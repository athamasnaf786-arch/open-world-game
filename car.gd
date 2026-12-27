extends CharacterBody3D

var mobile_controls: Control
var active := false
var speed := 0.0
var max_speed := 24.0
var acceleration := 16.0
var steer_rate := 1.55
var follow_camera: Camera3D

func _ready() -> void:
    var body := MeshInstance3D.new()
    var body_mesh := BoxMesh.new()
    body_mesh.size = Vector3(2.0, 0.82, 4.0)
    body.mesh = body_mesh
    body.position.y = 0.86
    body.material_override = _mat(Color(0.68, 0.055, 0.045), 0.28, 0.35)
    add_child(body)

    var cabin := MeshInstance3D.new()
    var cabin_mesh := BoxMesh.new()
    cabin_mesh.size = Vector3(1.62, 0.78, 1.85)
    cabin.mesh = cabin_mesh
    cabin.position = Vector3(0, 1.55, -0.25)
    cabin.material_override = _mat(Color(0.10, 0.19, 0.24), 0.20, 0.25)
    add_child(cabin)

    for x in [-0.94, 0.94]:
        for z in [-1.25, 1.25]:
            var wheel := MeshInstance3D.new()
            var wheel_mesh := CylinderMesh.new()
            wheel_mesh.top_radius = 0.36
            wheel_mesh.bottom_radius = 0.36
            wheel_mesh.height = 0.22
            wheel.mesh = wheel_mesh
            wheel.rotation_degrees.z = 90
            wheel.position = Vector3(x, 0.40, z)
            wheel.material_override = _mat(Color(0.025, 0.025, 0.03), 0.95)
            add_child(wheel)

    var shape := BoxShape3D.new()
    shape.size = Vector3(2.0, 1.45, 4.0)
    var collision := CollisionShape3D.new()
    collision.shape = shape
    collision.position.y = 0.8
    add_child(collision)

    follow_camera = Camera3D.new()
    follow_camera.position = Vector3(0, 4.1, 8.3)
    follow_camera.rotation_degrees.x = -18
    follow_camera.current = false
    add_child(follow_camera)

func _physics_process(delta: float) -> void:
    if not active:
        return
    var steering_input := 0.0
    var throttle := 0.0
    if mobile_controls:
        steering_input = mobile_controls.move_vector.x
        if mobile_controls.accelerate_down:
            throttle += 1.0
        if mobile_controls.brake_down:
            throttle -= 1.0
    if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
        steering_input -= 1.0
    if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
        steering_input += 1.0
    if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
        throttle += 1.0
    if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
        throttle -= 1.0

    throttle = clamp(throttle, -1.0, 1.0)
    speed = move_toward(speed, throttle * max_speed, acceleration * delta)
    if abs(speed) > 0.25:
        rotate_y(-steering_input * steer_rate * delta * sign(speed) * min(abs(speed) / 5.0, 1.0))
    var forward := -global_transform.basis.z
    velocity.x = forward.x * speed
    velocity.z = forward.z * speed
    velocity.y = -1.0
    move_and_slide()
    if is_on_wall():
        speed *= 0.6

func _mat(color: Color, roughness: float, metallic: float = 0.0) -> StandardMaterial3D:
    var m := StandardMaterial3D.new()
    m.albedo_color = color
    m.roughness = roughness
    m.metallic = metallic
    return m
