# 使用轻量 Node 镜像
FROM node:20-alpine

# 设置工作目录
WORKDIR /app

# 拷贝 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm install

# 拷贝前端源码
COPY . .

# 暴露 Vite 默认端口
EXPOSE 5173

# 启动命令
CMD ["npm", "run", "dev"]