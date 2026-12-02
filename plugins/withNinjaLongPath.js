// Windows build fix: ninja < 1.11 (bundled with Android SDK's CMake 3.22.1) fails on
// long paths with "ninja: error: Stat(...): Filename longer than 260 characters"
// (react-native-gesture-handler codegen object paths exceed the legacy MAX_PATH).
//
// This plugin appends a Groovy snippet to android/app/build.gradle that, at every
// Gradle invocation, replaces any SDK-bundled ninja older than 1.11 with the vendored
// binary at plugins/ninja-longpath/ninja.exe (original is kept as ninja-orig.exe).
// No-op on non-Windows machines and when the installed ninja already supports long paths.

const MARKER = 'ninja-longpath';

function loadConfigPlugins() {
  const candidates = ['expo/config-plugins', '@expo/config-plugins', 'expo/node_modules/@expo/config-plugins'];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') {
        throw error;
      }
    }
  }
  throw new Error('Unable to resolve @expo/config-plugins for withNinjaLongPath');
}

const { withAppBuildGradle } = loadConfigPlugins();

const NINJA_PATCH_GROOVY = `\
// ninja-longpath: Windows fix for "Filename longer than 260 characters" —
// ninja < 1.11 (bundled with SDK CMake 3.22.1) cannot stat long object paths.
// Replaces it with the vendored ninja (plugins/ninja-longpath/ninja.exe). No-op elsewhere.
if (System.getProperty("os.name").toLowerCase().contains("windows")) {
    def vendoredNinja = new File(rootProject.projectDir.parentFile, "plugins/ninja-longpath/ninja.exe")
    def props = new Properties()
    def lp = rootProject.file("local.properties")
    if (lp.exists()) lp.withInputStream { props.load(it) }
    def sdkDir = props.getProperty("sdk.dir") ?: System.getenv("ANDROID_HOME") ?: System.getenv("ANDROID_SDK_ROOT")
    if (sdkDir != null && vendoredNinja.exists()) {
        def cmakeRoot = new File(sdkDir, "cmake")
        if (cmakeRoot.isDirectory()) {
            cmakeRoot.eachDir { cmakeDir ->
                def ninja = new File(cmakeDir, "bin/ninja.exe")
                if (!ninja.isFile()) return
                def version = ""
                try {
                    def proc = [ninja.absolutePath, "--version"].execute()
                    proc.waitFor(5, java.util.concurrent.TimeUnit.SECONDS)
                    version = proc.in.text.trim()
                } catch (Exception ignored) {
                    return
                }
                def m = (version =~ /(\\d+)\\.(\\d+)/)
                if (!m.find()) return
                def major = m.group(1).toInteger()
                def minor = m.group(2).toInteger()
                if (major > 1 || (major == 1 && minor >= 11)) return
                def backup = new File(cmakeDir, "bin/ninja-orig.exe")
                if (!backup.exists() && !ninja.renameTo(backup)) {
                    throw new GradleException("ninja-longpath: cannot backup " + ninja)
                }
                java.nio.file.Files.copy(vendoredNinja.toPath(), ninja.toPath(),
                        java.nio.file.StandardCopyOption.REPLACE_EXISTING)
                println "ninja-longpath: patched " + ninja + " (ninja " + version + " -> vendored, long-path support)"
            }
        }
    }
}`;

const withNinjaLongPath = (config) =>
  withAppBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes(MARKER)) {
      mod.modResults.contents += '\n' + NINJA_PATCH_GROOVY + '\n';
    }
    return mod;
  });

module.exports = withNinjaLongPath;
