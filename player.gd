extends CharacterBody3D

var mobile_controls: Control
var active := true
var walk_speed := 6.5
var gravity := 19.0
var follow_camera: Camera3D

func _ready() -> void:
    var visual := MeshInstance3D.new()
    var capsule := CapsuleMesh.new()
    capsule.radius = 0.40
    capsule.height = 1.8
    visual.mesh = capsule
    visual.position.y = 0.9
    visual.material_override = _mat(Color(0.10, 0.30, 0.82))
    add_child(visual)

    var shape := CapsuleShape3D.new()
    shape.radius = 0.40
    shape.height = 1.8
    var collision := CollisionShape3D.new()
    collision.shape = shape
    collision.position.y = 0.9
    add_child(collision)

    follow_camera = Camera3D.new()
    follow_camera.position = Vector3(0, 3.2, 6.5)
    follow_camera.rotation_degrees.x = -19
    follow_camera.current = true
    add_child(follow_camera)

func _physics_process(delta: float) -> void:
    if not active:
        return
    var move := Vector2.ZERO
    if mobile_controls:
        move = mobile_controls.move_vector
    move.x += float(Input.is_key_pressed(KEY_D)) - float(Input.is_key_pressed(KEY_A))
    move.y += float(Input.is_key_pressed(KEY_W)) - float(Input.is_key_pressed(KEY_S))
    move = move.limit_length(1.0)

    var forward := -global_transform.basis.z
    var right := global_transform.basis.x
    var direction := (right * move.x + forward * move.y).normalized()
    velocity.x = direction.x * walk_speed
    velocity.z = direction.z * walk_speed
    if direction.length() > 0.1:
        look_at(global_position + Vector3(direction.x, 0, direction.z), Vector3.UP)

    if not is_on_floor():
        velocity.y -= gravity * delta
    elif (mobile_controls and mobile_controls.jump_down) or Input.is_key_pressed(KEY_SPACE):
        velocity.y = 6.8
    move_and_slide()

func _mat(color: Color) -> StandardMaterial3D:
    var m := StandardMaterial3D.new()
    m.albedo_color = color
    m.roughness = 0.82
    return m
