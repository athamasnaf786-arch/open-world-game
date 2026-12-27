extends Node3D

const PLAYER_SCRIPT = preload("res://scripts/player.gd")
const CAR_SCRIPT = preload("res://scripts/car.gd")
const UI_SCRIPT = preload("res://scripts/mobile_ui.gd")

var player: CharacterBody3D
var car: CharacterBody3D
var mobile_ui: CanvasLayer
var driving := false
var _interact_latch := false
var info_label: Label

func _ready() -> void:
    _make_environment()
    _make_city()
    _make_player()
    _make_car()
    _make_ui()

func _process(_delta: float) -> void:
    var pressed := mobile_ui.get_node("Controls").interact_down
    if pressed and not _interact_latch:
        _toggle_car()
    _interact_latch = pressed
    if Input.is_action_just_pressed("interact"):
        _toggle_car()

func _make_environment() -> void:
    var env_node := WorldEnvironment.new()
    var env := Environment.new()
    env.background_mode = Environment.BG_SKY
    var sky := Sky.new()
    var sky_mat := ProceduralSkyMaterial.new()
    sky_mat.sky_top_color = Color(0.18, 0.38, 0.68)
    sky_mat.sky_horizon_color = Color(0.70, 0.82, 0.92)
    sky_mat.ground_bottom_color = Color(0.16, 0.20, 0.16)
    sky_mat.ground_horizon_color = Color(0.55, 0.62, 0.54)
    sky.sky_material = sky_mat
    env.sky = sky
    env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
    env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
    env_node.environment = env
    add_child(env_node)

    var sun := DirectionalLight3D.new()
    sun.name = "Sun"
    sun.rotation_degrees = Vector3(-48, -32, 0)
    sun.light_energy = 1.25
    sun.shadow_enabled = true
    add_child(sun)

func _make_city() -> void:
    _box(Vector3(0, -0.55, 0), Vector3(150, 1, 150), Color(0.22, 0.38, 0.22), true)
    # Asphalt road grid and perimeter loop
    _box(Vector3(0, -0.02, 0), Vector3(13, 0.12, 145), Color(0.105, 0.115, 0.13))
    _box(Vector3(0, -0.01, 0), Vector3(145, 0.12, 13), Color(0.105, 0.115, 0.13))
    _box(Vector3(0, 0, -58), Vector3(145, 0.12, 8), Color(0.105, 0.115, 0.13))
    _box(Vector3(0, 0, 58), Vector3(145, 0.12, 8), Color(0.105, 0.115, 0.13))
    _box(Vector3(-68, 0, 0), Vector3(8, 0.12, 120), Color(0.105, 0.115, 0.13))
    _box(Vector3(68, 0, 0), Vector3(8, 0.12, 120), Color(0.105, 0.115, 0.13))

    for z in range(-52, 54, 8):
        _box(Vector3(0, 0.065, z), Vector3(0.20, 0.025, 3.2), Color(0.95, 0.88, 0.58))
    for x in range(-52, 54, 8):
        _box(Vector3(x, 0.065, 0), Vector3(3.2, 0.025, 0.20), Color(0.95, 0.88, 0.58))

    var palette := [
        Color(0.76, 0.70, 0.59), Color(0.52, 0.64, 0.73),
        Color(0.78, 0.78, 0.73), Color(0.69, 0.55, 0.43),
        Color(0.50, 0.60, 0.55)
    ]
    var n := 0
    for x in [-49, -32, -17, 17, 32, 49]:
        for z in [-49, -32, -17, 17, 32, 49]:
            if abs(x) < 18 or abs(z) < 18:
                continue
            var h := 8.0 + float((n * 7) % 19)
            _building(Vector3(x, h * 0.5, z), Vector3(10.5, h, 10.5), palette[n % palette.size()])
            n += 1

    # Green park with trees
    _box(Vector3(-33, 0.02, 0), Vector3(15, 0.12, 15), Color(0.13, 0.39, 0.18))
    for p in [Vector3(-37, 0, -5), Vector3(-29, 0, -5), Vector3(-37, 0, 5), Vector3(-29, 0, 5)]:
        _tree(p)

    var sign := _box(Vector3(0, 2.2, -64), Vector3(13, 3.6, 0.5), Color(0.035, 0.13, 0.18))
    var label := Label3D.new()
    label.text = "TWO ISLANDS  |  CITY 01"
    label.font_size = 48
    label.position = Vector3(0, 2.35, -63.70)
    label.modulate = Color(1.0, 0.84, 0.42)
    add_child(label)

func _make_player() -> void:
    player = PLAYER_SCRIPT.new()
    player.name = "Player"
    player.position = Vector3(-5, 0.1, 8)
    add_child(player)

func _make_car() -> void:
    car = CAR_SCRIPT.new()
    car.name = "StarterCar"
    car.position = Vector3(5, 0.1, 8)
    add_child(car)

func _make_ui() -> void:
    mobile_ui = CanvasLayer.new()
    mobile_ui.name = "MobileUI"
    add_child(mobile_ui)
    var ui := UI_SCRIPT.new()
    ui.name = "Controls"
    mobile_ui.add_child(ui)
    player.mobile_controls = ui
    car.mobile_controls = ui
    info_label = Label.new()
    info_label.position = Vector2(18, 14)
    info_label.text = "TWO ISLANDS  |  WALKING  |  Approach car and tap USE"
    info_label.add_theme_font_size_override("font_size", 18)
    info_label.add_theme_color_override("font_color", Color.WHITE)
    info_label.add_theme_color_override("font_shadow_color", Color.BLACK)
    info_label.add_theme_constant_override("shadow_offset_x", 2)
    info_label.add_theme_constant_override("shadow_offset_y", 2)
    mobile_ui.add_child(info_label)

func _toggle_car() -> void:
    if not driving:
        if player.global_position.distance_to(car.global_position) <= 5.0:
            driving = true
            player.active = false
            player.visible = false
            car.active = true
            car.follow_camera.current = true
            info_label.text = "TWO ISLANDS  |  DRIVING  |  Tap USE to exit"
    else:
        driving = false
        car.active = false
        car.follow_camera.current = false
        player.global_position = car.global_position + car.global_transform.basis.x * 2.7 + Vector3.UP * 0.15
        player.velocity = Vector3.ZERO
        player.visible = true
        player.active = true
        player.follow_camera.current = true
        info_label.text = "TWO ISLANDS  |  WALKING  |  Approach car and tap USE"

func _building(pos: Vector3, size: Vector3, color: Color) -> void:
    _box(pos, size, color, true)
    var glass := _material(Color(0.10, 0.22, 0.30), 0.25, 0.25)
    var rows := int(size.y / 3.0)
    for row in range(1, rows):
        var win := MeshInstance3D.new()
        var mesh := BoxMesh.new()
        mesh.size = Vector3(size.x * 0.72, 0.75, 0.07)
        win.mesh = mesh
        win.position = pos + Vector3(0, -size.y * 0.5 + float(row) * 3.0, size.z * 0.5 + 0.05)
        win.material_override = glass
        add_child(win)

func _tree(pos: Vector3) -> void:
    _box(pos + Vector3(0, 0.9, 0), Vector3(0.4, 1.8, 0.4), Color(0.27, 0.16, 0.08))
    var crown := MeshInstance3D.new()
    var mesh := SphereMesh.new()
    mesh.radius = 1.35
    mesh.height = 2.7
    crown.mesh = mesh
    crown.position = pos + Vector3(0, 2.7, 0)
    crown.material_override = _material(Color(0.06, 0.29, 0.12), 0.95)
    add_child(crown)

func _box(pos: Vector3, size: Vector3, color: Color, solid := false) -> MeshInstance3D:
    var instance := MeshInstance3D.new()
    var mesh := BoxMesh.new()
    mesh.size = size
    instance.mesh = mesh
    instance.position = pos
    instance.material_override = _material(color, 0.86)
    add_child(instance)
    if solid:
        var body := StaticBody3D.new()
        var shape := BoxShape3D.new()
        shape.size = size
        var collision := CollisionShape3D.new()
        collision.shape = shape
        body.position = pos
        body.add_child(collision)
        add_child(body)
    return instance

func _material(color: Color, roughness := 0.8, metallic := 0.0) -> StandardMaterial3D:
    var mat := StandardMaterial3D.new()
    mat.albedo_color = color
    mat.roughness = roughness
    mat.metallic = metallic
    return mat
