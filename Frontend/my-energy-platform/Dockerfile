# Stage 1: Build the React Application
FROM node:20-alpine AS build

# Set the working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application source code
COPY . .

# Build the application for production
RUN npm run build


# Stage 2: Serve the application with Nginx
FROM nginx:stable-alpine

# Copy the built files from the 'build' stage
COPY --from=build /usr/src/app/dist /usr/share/nginx/html

# ✅ FIX: Copy the nginx configuration directly into the image
COPY .nginx/nginx.conf /etc/nginx/conf.d/default.conf

# When the container starts, nginx will automatically serve the files.
# Expose port 80 for the Nginx server
EXPOSE 80

# The default nginx command will start the server
CMD ["nginx", "-g", "daemon off;"]