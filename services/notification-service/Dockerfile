FROM golang:1.21-alpine as builder

WORKDIR /app

# 安装系统依赖
RUN apk add --no-cache git

# 复制 go.mod 和 go.sum
COPY go.mod go.sum ./

# 下载依赖
RUN go mod download

# 复制源代码
COPY main.go ./

# 构建应用
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o notification-service .

# 创建生产镜像
FROM alpine:3.18

WORKDIR /app

# 安装必要的证书
RUN apk --no-cache add ca-certificates

# 复制编译好的二进制文件
COPY --from=builder /app/notification-service ./notification-service

# 创建非 root 用户
RUN addgroup -g 1001 -S appgroup
RUN adduser -S appuser -u 1001
RUN chown -R appuser:appgroup /app
USER appuser

# 暴露端口
EXPOSE 8005

# 启动应用
CMD ["./notification-service"]
