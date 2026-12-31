# Stage 1: Build the React application using Node.js
FROM node:24-alpine AS build

# Set the working directory inside the container
WORKDIR /app

# Copy package files to the container
# This allows Docker to cache dependency installation separately
COPY package*.json ./

# Install dependencies using the lock file
RUN npm ci

# Copy the remaining frontend source code into the container
COPY . .

# Generate an optimized production build using Vite
# The generated static files are stored in the dist directory
RUN npm run build


# Stage 2: Serve the production build using Nginx
FROM nginx:alpine

# Copy the generated dist files from the build stage
# into Nginx's default directory for serving static content
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration into the container
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Document that the container listens on port 80
EXPOSE 80
