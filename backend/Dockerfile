FROM node:20-slim

WORKDIR /app

# Installer les dépendances système pour compiler bcrypt/sqlite3
RUN apt-get update && apt-get install -y python3 g++ make && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm install

COPY . .

RUN mkdir -p /app/data

EXPOSE 3000
CMD ["node", "server.js"]