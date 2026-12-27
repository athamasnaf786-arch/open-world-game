# TWO ISLANDS — Stage 1
## Godot 4 Android-ready starter project

This is the first playable prototype foundation for the original TWO ISLANDS open-world game.

### Included in this build
- One small procedural 3D city
- One controllable third-person player
- One simple drivable starter car
- Enter/exit vehicle interaction
- Touchscreen movement, jump, accelerate, brake and USE controls
- Roads, lane markings, buildings, park trees, sky and directional sunlight
- Basic collision for the ground, buildings and car

### Requirements
- Godot 4.3 or later
- Android phone for APK testing, or a PC for editor testing
- Android export templates and Android SDK for APK export

### Open and run
1. Download and extract this repository.
2. Open Godot 4.
3. Select **Import**.
4. Choose this folder's `project.godot`.
5. Open the project and press **F6** or **F5**.

### Controls
**Touchscreen**
- Lower-left area: movement / steering joystick
- GO: accelerate
- BRAKE: brake or reverse
- USE: enter or exit the car (when close)
- JUMP: jump while walking

**Keyboard testing**
- W/A/S/D: move on foot
- E: enter or exit car
- W/S: accelerate / brake while driving
- A/D: steer while driving
- Space: jump

### Export to Android
1. In Godot, install matching export templates from **Editor > Manage Export Templates**.
2. Install Android Studio and the Android SDK components.
3. In **Editor > Editor Settings > Export > Android**, configure the Java SDK and Android SDK paths.
4. Open **Project > Export**, add an Android preset, and set a unique package name such as `com.yourstudio.twoislands`.
5. Export an APK and install it on your test phone.

### GitHub upload
Create a GitHub repository named `TWO-ISLANDS`, then upload the extracted project files and folders. Keep `project.godot` at the repository root.

### Visual-quality note
The project is configured for Godot's mobile-friendly GL Compatibility renderer. This is a playable prototype, not a finished AAA game. Android hardware does not support every Unreal Engine 5 desktop feature; advanced effects, high-detail assets, traffic, NPCs, weather and the remaining five cities will be added in later development stages.
