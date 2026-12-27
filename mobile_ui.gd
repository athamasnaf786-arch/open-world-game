extends Control

var move_vector := Vector2.ZERO
var accelerate_down := false
var brake_down := false
var interact_down := false
var jump_down := false
var _touch_points: Dictionary = {}
var _pressed_interact := false
var _pressed_jump := false

func _ready() -> void:
    set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    mouse_filter = Control.MOUSE_FILTER_STOP

func _input(event: InputEvent) -> void:
    if event is InputEventScreenTouch:
        if event.pressed:
            _touch_points[event.index] = event.position
        else:
            _touch_points.erase(event.index)
        _refresh()
    elif event is InputEventScreenDrag:
        _touch_points[event.index] = event.position
        _refresh()
    elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
        if event.pressed:
            _touch_points[-1] = event.position
        else:
            _touch_points.erase(-1)
        _refresh()
    elif event is InputEventMouseMotion and _touch_points.has(-1):
        _touch_points[-1] = event.position
        _refresh()

func _refresh() -> void:
    var size := get_viewport_rect().size
    var joy_center := Vector2(size.x * 0.18, size.y * 0.80)
    var joy_radius := min(size.x, size.y) * 0.16
    var new_move := Vector2.ZERO
    var new_accel := false
    var new_brake := false
    var new_interact := false
    var new_jump := false

    for p in _touch_points.values():
        var pos: Vector2 = p
        if pos.x < size.x * 0.46 and pos.y > size.y * 0.48:
            var delta := pos - joy_center
            if delta.length() > joy_radius:
                delta = delta.normalized() * joy_radius
            new_move = Vector2(delta.x / joy_radius, -delta.y / joy_radius)
        elif pos.x > size.x * 0.70:
            if pos.y > size.y * 0.70:
                new_accel = true
            elif pos.y > size.y * 0.48:
                new_brake = true
            else:
                new_interact = true
        elif pos.x > size.x * 0.49 and pos.y < size.y * 0.52:
            new_jump = true

    move_vector = new_move.limit_length(1.0)
    accelerate_down = new_accel
    brake_down = new_brake
    interact_down = new_interact
    jump_down = new_jump
    queue_redraw()

func _draw() -> void:
    var s := get_viewport_rect().size
    var center := Vector2(s.x * 0.18, s.y * 0.80)
    var radius := min(s.x, s.y) * 0.16
    draw_circle(center, radius, Color(0.03, 0.06, 0.10, 0.30))
    draw_arc(center, radius, 0.0, TAU, 48, Color(1, 1, 1, 0.65), 3.0)
    draw_circle(center + Vector2(move_vector.x, -move_vector.y) * radius * 0.62, radius * 0.27, Color(0.82, 0.91, 1, 0.60))
    _button(Vector2(s.x * 0.84, s.y * 0.82), "GO", accelerate_down)
    _button(Vector2(s.x * 0.84, s.y * 0.58), "BRAKE", brake_down)
    _button(Vector2(s.x * 0.84, s.y * 0.29), "USE", interact_down)
    _button(Vector2(s.x * 0.60, s.y * 0.29), "JUMP", jump_down)

func _button(pos: Vector2, title: String, down: bool) -> void:
    var color := Color(0.10, 0.50, 0.90, 0.78) if down else Color(0.025, 0.055, 0.09, 0.58)
    draw_circle(pos, 38.0, color)
    draw_arc(pos, 38.0, 0.0, TAU, 36, Color(1, 1, 1, 0.82), 2.0)
    draw_string(ThemeDB.fallback_font, pos + Vector2(-27, 5), title, HORIZONTAL_ALIGNMENT_CENTER, 54, 13, Color.WHITE)
