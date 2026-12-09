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

Progression stockée **localement**. Import / export CSV pour sauvegarde.

## Prérequis (à installer une fois)

1. **Android Studio**  
   https://developer.android.com/studio  
   Installer avec les composants proposés par défaut (Android SDK, Platform-Tools, Build-Tools).

2. Pendant le premier lancement d’Android Studio : **More Actions → SDK Manager**  
   Cocher :
   - Android SDK Platform **35** (ou celle proposée)
   - Android SDK Build-Tools
   - Android SDK Platform-Tools

3. **Node.js**  
   https://nodejs.org/

## Build APK (comme English-Training)

Dans PowerShell, à la racine du dépôt :

```powershell
cd D:\tout_et_rien\English-vocab
npm install
npm run build:apk
```

Aucune clé de signature n’est requise pour le build **debug**.

APK :

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

Copier ce fichier sur le téléphone et l’ouvrir, ou :

```powershell
adb install -r android\app\build\outputs\apk\debug\app-debug.apk
```

## APK release signé (mises à jour sans désinstaller)

Le keystore **ne doit jamais** être versionné. En local, créer :

`android/keystore.properties`

```properties
storeFile=D:/chemin/absolu/vers/lexis-release.keystore
storePassword=***
keyAlias=lexis
keyPassword=***
```

Exemple : `android/keystore.properties.example`.

Créer la clé une fois :

```powershell
mkdir credentials
keytool -genkeypair -v `
  -storetype PKCS12 `
  -keystore credentials\lexis-release.keystore `
  -alias lexis `
  -keyalg RSA -keysize 2048 -validity 10000 `
  -dname "CN=Lexis,OU=Mobile,O=Peti6inge,L=Paris,ST=IDF,C=FR"
```

Puis :

```powershell
npm run build:apk:release
```

APK signé :

```text
android\app\build\outputs\apk\release\app-release.apk
```

Conservez **la même keystore** pour pouvoir mettre à jour un APK déjà installé.

## Dev JS (optionnel)

```powershell
npm start
```

## CSV

Colonnes :

`id,rank,word,translation_fr,example,knowledge_index,last_reviewed_at`

## Identifiants Android

- package : `com.peti6inge.lexis`
- versionName : `1.0.0`
- versionCode : `1` (incrémentez à chaque release)
