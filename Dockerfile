FROM node:22-alpine

WORKDIR app-client

COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 4200

CMD npm run start
