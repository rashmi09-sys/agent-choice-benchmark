plugins { id("com.android.application"); id("org.jetbrains.kotlin.android"); id("org.jetbrains.kotlin.plugin.compose") }
android { namespace = "com.acme.shop"; compileSdk = 36
  defaultConfig { applicationId = "com.acme.shop"; minSdk = 26; targetSdk = 36; versionCode = 1; versionName = "1.0" }
  buildFeatures { compose = true } }
dependencies {
  implementation(platform("androidx.compose:compose-bom:2025.10.00"))
  implementation("androidx.activity:activity-compose:1.11.0")
  implementation("androidx.compose.material3:material3")
}
