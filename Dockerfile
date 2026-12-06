FROM node:20-alpine

WORKDIR /app

# 1) Avval faqat bog‘liqliklar - qatlam keshidan foydalanish uchun
COPY package*.json ./
RUN npm ci --omit=dev

# 2) Keyin ilova kodi
COPY . .

ENV NODE_ENV=production
EXPOSE 3000

# Root bo‘lmagan foydalanuvchi bilan ishga tushirish (xavfsizlik)
USER node

HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "server.js"]
