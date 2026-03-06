FROM node:20-alpine

# Add a work directory
WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 8484
CMD [ "npm", "start" ]