import {BufferGeometry, Float32BufferAttribute, Group, Line, LineBasicMaterial, MathUtils, Points, PointsMaterial, Vector3} from "three";
import {CSS3DSprite} from "../../../../../core/renderer/css/CSS3DSprite.js";
import {Locale} from "../../../../locale/LocaleManager.js";

/**
 * Editor-only measurement annotation with a screen-facing CSS3D label.
 *
 * @class MeasurementHelper
 * @extends {Group}
 * @param {number} mode Distance, area or angle measurement mode.
 */
class MeasurementHelper extends Group
{
	constructor(mode)
	{
		super();

		/**
		 * Measurement mode.
		 *
		 * @attribute mode
		 * @type {number}
		 */
		this.mode = mode;

		/**
		 * Calculated value, or null for an incomplete annotation.
		 *
		 * @attribute value
		 * @type {number}
		 */
		this.value = null;

		/**
		 * Outline drawn over scene geometry.
		 *
		 * @attribute line
		 * @type {Line}
		 */
		var material = new LineBasicMaterial({color: 0xFFFF00, depthTest: false, depthWrite: false});
		this.line = new Line(new BufferGeometry(), material);

		/**
		 * Angle arc sharing the outline material.
		 *
		 * @attribute arc
		 * @type {Line}
		 */
		this.arc = new Line(new BufferGeometry(), material);
		this.line.frustumCulled = false;
		this.arc.frustumCulled = false;
		this.add(this.line, this.arc);

		/**
		 * Screen-sized markers at the selected points.
		 *
		 * @attribute markers
		 * @type {Points}
		 */
		this.markers = new Points(new BufferGeometry(), new PointsMaterial({color: 0xFFFF00, size: 6, sizeAttenuation: false, depthTest: false, depthWrite: false}));
		this.markers.frustumCulled = false;
		this.add(this.markers);

		/**
		 * Label kept at a constant size in CSS pixels.
		 *
		 * @attribute label
		 * @type {CSS3DSprite}
		 */
		var element = document.createElement("div");
		element.className = "measurement-label";
		this.label = new CSS3DSprite(element);
		this.label.visible = false;
		this.add(this.label);
	}

	/**
	 * Update a polyline without retaining replaced GPU buffers.
	 *
	 * @method updateGeometry
	 * @param {Object3D} object Line or point markers to update.
	 * @param {Vector3[]} points World-space points.
	 */
	updateGeometry(object, points)
	{
		object.visible = points.length > 0;
		if (points.length === 0)
		{
			return;
		}

		var position = object.geometry.getAttribute("position");
		if (position === undefined || position.count !== points.length)
		{
			object.geometry.dispose();
			position = new Float32BufferAttribute(new Float32Array(points.length * 3), 3);
			object.geometry.setAttribute("position", position);
		}

		for (var i = 0; i < points.length; i++)
		{
			position.setXYZ(i, points[i].x, points[i].y, points[i].z);
		}
		position.needsUpdate = true;
	}

	/**
	 * Calculate the value and annotation geometry from the selected points.
	 * Area points must form a simple planar polygon in boundary order.
	 *
	 * @method setPoints
	 * @param {Vector3[]} points World-space points.
	 */
	setPoints(points)
	{
		var outline = points.slice();
		var arc = [];
		this.value = null;
		this.label.visible = false;

		if (this.mode === MeasurementHelper.DISTANCE && points.length === 2)
		{
			this.value = points[0].distanceTo(points[1]);
			this.label.position.copy(points[0]).add(points[1]).multiplyScalar(0.5);
			this.label.element.textContent = this.value.toFixed(2) + " " + Locale.measurementUnits;
		}
		else if (this.mode === MeasurementHelper.AREA && points.length >= 3)
		{
			var area = new Vector3();
			var origin = points[0];
			this.label.position.set(0, 0, 0);
			for (var i = 0; i < points.length; i++)
			{
				var current = points[i].clone().sub(origin);
				var next = points[(i + 1) % points.length].clone().sub(origin);
				area.add(current.cross(next));
				this.label.position.add(points[i]);
			}
			this.value = area.length() * 0.5;
			this.label.position.divideScalar(points.length);
			this.label.element.textContent = this.value.toFixed(2) + " " + Locale.measurementSquareUnits;
			outline.push(points[0]);
		}
		else if (this.mode === MeasurementHelper.ANGLE && points.length === 3)
		{
			var start = points[0].clone().sub(points[1]);
			var end = points[2].clone().sub(points[1]);
			var radius = Math.min(start.length(), end.length()) * 0.25;
			if (radius > 0)
			{
				start.normalize();
				end.normalize();
				var angle = Math.acos(MathUtils.clamp(start.dot(end), -1, 1));
				var normal = new Vector3().crossVectors(start, end);
				if (normal.lengthSq() < 1e-12)
				{
					normal.crossVectors(start, Math.abs(start.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0));
				}
				var tangent = new Vector3().crossVectors(normal.normalize(), start);
				for (var j = 0; j <= 32; j++)
				{
					var step = angle * j / 32;
					arc.push(start.clone().multiplyScalar(Math.cos(step) * radius).addScaledVector(tangent, Math.sin(step) * radius).add(points[1]));
				}
				this.value = MathUtils.radToDeg(angle);
				this.label.position.copy(arc[16]).sub(points[1]).multiplyScalar(1.5).add(points[1]);
				this.label.element.textContent = this.value.toFixed(2) + "°";
			}
		}

		this.updateGeometry(this.line, outline);
		this.updateGeometry(this.arc, arc);
		this.updateGeometry(this.markers, points);
	}

	/**
	 * Keep the CSS3D label legible at any zoom and hide it outside the camera depth range.
	 *
	 * @method updateLabel
	 * @param {Camera} camera Editor camera.
	 * @param {number} height Viewport height in CSS pixels.
	 */
	updateLabel(camera, height)
	{
		var depth = -this.label.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
		this.label.visible = this.visible && this.value !== null && depth >= camera.near && depth <= camera.far && height > 0;
		if (this.label.visible)
		{
			var scale = 2 / (height * camera.projectionMatrix.elements[5]);
			this.label.scale.setScalar(camera.isPerspectiveCamera ? scale * depth : scale);
		}
	}

	/**
	 * Release annotation buffers, materials and its CSS3D element.
	 *
	 * @method dispose
	 */
	dispose()
	{
		this.remove(this.label);
		this.line.geometry.dispose();
		this.arc.geometry.dispose();
		this.markers.geometry.dispose();
		this.line.material.dispose();
		this.markers.material.dispose();
		if (this.parent !== null)
		{
			this.parent.remove(this);
		}
	}
}

/**
 * Distance between two points.
 *
 * @static
 * @attribute DISTANCE
 * @type {number}
 */
MeasurementHelper.DISTANCE = 103;

/**
 * Area enclosed by a planar polygon.
 *
 * @static
 * @attribute AREA
 * @type {number}
 */
MeasurementHelper.AREA = 104;

/**
 * Angle formed by three points, with the second point as the vertex.
 *
 * @static
 * @attribute ANGLE
 * @type {number}
 */
MeasurementHelper.ANGLE = 105;

export {MeasurementHelper};
