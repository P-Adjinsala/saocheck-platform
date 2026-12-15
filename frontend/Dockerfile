# --- Build stage ---
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Adresse publique du site (ex. « https://www.saocheck.org ») : remplace l'adresse de la démo Netlify dans
# les balises de partage, robots.txt et sitemap.xml. Vide : l'adresse de la démo est gardée.
ARG SITE_URL=""
RUN if [ -n "$SITE_URL" ]; then \
      sed -i "s#https://saocheck-demo.netlify.app#${SITE_URL%/}#g" dist/index.html dist/robots.txt dist/sitemap.xml; \
    fi

# --- Serve stage ---
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
