# Étape 1 : Build de l'application
FROM node:20-alpine AS build

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers package.json et package-lock.json pour installer les dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm install --frozen-lockfile

# Copier les fichiers sources et public
COPY public ./public
COPY src ./src
COPY .env* ./
COPY craco.config.js ./

# Construire l'application React
RUN npm run build

# Étape 2 : Serveur Nginx
FROM nginx:alpine

# Copier le build React depuis l'étape précédente
COPY --from=build /app/build /usr/share/nginx/html

# Copier la configuration personnalisée de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exposer le port 80
EXPOSE 80

# Démarrer Nginx en mode foreground
CMD ["nginx", "-g", "daemon off;"]