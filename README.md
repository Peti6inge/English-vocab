# Lexis

Application Android de révision du vocabulaire anglais (MVP, top 500 COCA), sans compte.

## Fonctionnement

- Une carte affiche d’abord **uniquement le mot**.
- **Swipe gauche immédiat** → indice de connaissance = **5** (maîtrisé, jamais resoumis).
- **Swipe droite** impossible tant que la carte n’est pas révélée.
- **Toucher** → traduction FR + phrase d’exemple.
- Après révélation : gauche **+1**, droite **−1** (plancher 0, plafond 5).
- `lastReviewedAt` mis à jour à **chaque swipe**.
- File basée sur la courbe d’oubli (D0=8h … D4=384h), indices 4→0, puis mots jamais vus.

Progression stockée **localement** (AsyncStorage). Import / export CSV pour sauvegarde.

## Stack

- Expo SDK 58 + Expo Router
- React Native Gesture Handler / Reanimated
- Open-Meteo (météo optionnelle via localisation)

## Développement

```bash
npm install
npx expo start
```

## Compilation APK en local (Android)

Prérequis : JDK 17+, Android Studio / SDK, variables `ANDROID_HOME`.

### 1. Créer une clé de signature (une seule fois)

Conservez cette clé : elle permet de **mettre à jour** l’APK sans désinstaller.

```bash
mkdir -p credentials
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore credentials/lexis-release.keystore \
  -alias lexis \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Lexis,OU=Mobile,O=Peti6inge,L=Paris,ST=IDF,C=FR"
```

### 2. Fichier `credentials.json`

```bash
cp credentials.json.example credentials.json
# renseigner keystorePassword / keyPassword
```

Ne jamais committer `credentials.json` ni le keystore.

### 3. Générer le projet natif et builder

```bash
npx expo prebuild --platform android
npx eas-cli@latest build --platform android --profile production --local
```

L’APK signé est produit localement. Alternative Gradle après `prebuild` :

```bash
cd android
./gradlew app:assembleRelease
```

(Pour Gradle, configurez aussi `MYAPP_UPLOAD_*` dans `~/.gradle/gradle.properties` comme indiqué dans la [doc Expo](https://docs.expo.dev/guides/local-app-production/).)

## CSV

Colonnes :

`id,rank,word,translation_fr,example,knowledge_index,last_reviewed_at`

L’import fusionne la progression par `id`.

## Tests

```bash
npx tsx scripts/test-queue.ts
npm run typecheck
```

## Identifiants Android

- package : `com.peti6inge.lexis`
- versionName : `1.0.0` (`app.json`)
- versionCode : `1` (incrémentez à chaque release Play / sideload update)
