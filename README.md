# Présentation courte
marecherche-public est une application web pour rechercher et postuler des entreprises (annonces / profils). Architecture full‑stack : backend Node.js/Express qui expose une API et frontend TypeScript + Vite (React). Conçue pour être simple à déployer et à tester localement.
<img width="1893" height="905" alt="image" src="https://github.com/user-attachments/assets/fe2e1bd3-7e5d-4470-adb2-e07247ee1237" />

# Prérequis
- Node.js (>= 16 recommandé)
- npm 
- MongoDB (locale ou Atlas)
- React 18
- TypeScrypte 5
- Tailwindcss 4

# Installation (professionnelle et reproductible)
2. Backend
   - cd backend
   - Copier le fichier d'exemple:
   -.env.example .env
   - Installer les dépendances :
     - npm install
   - Import de données de test (facultatif, utile pour la PHASE DE TEST) :
     - node importDatacontact.js

   - Lancer le serveur :
   ```>> cd backend```
   ```>> npm run dev```

3. Frontend
     - npm install
   - Lancer le serveur de développement (Vite) :
   ```>> cd frontend```
   ```>> npm run dev```

# Notes

Pour la PHASE DE TEST des boutons "postuler" et "visiter le site" :
Vous devez faire un import dans la BDD MongoDB à l'aide du fichier importDatacontact.js
>> cd backend
>> node importDatacontact.js 

Les PHASES TEST sont déjà en place dans les fichiers suivants : 
(voir les commentaires pour le mode production)
frontend>src>components>Map.tsx : siren = "00000000";
frontend>src>components>ApplyButton.tsx : siren = "00000000";
