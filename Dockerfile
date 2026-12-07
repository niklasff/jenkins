FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /usr/src/app
COPY ["package.json", "package-lock.json*", "npm-shrinkwrap.json*", "./"]
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-distutils make g++ \
    && rm -rf /var/lib/apt/lists/*
RUN npm install --production && mv node_modules ../
COPY . .
EXPOSE 3000
RUN chown -R node /usr/src/app
USER node
CMD ["npm", "start"]
