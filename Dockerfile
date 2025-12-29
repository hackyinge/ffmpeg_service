FROM node:18-alpine

# 使用阿里云镜像源加速（国内网络环境下显著提升速度）
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories && \
    apk update && \
    apk add --no-cache ffmpeg python3 make g++

WORKDIR /app

# 优化缓存：先复制依赖文件，避免代码变更时重装依赖
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3001
CMD ["npm", "start"]
