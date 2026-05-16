# Makefile for CoolAi Project

.PHONY: help install build test clean dev start-db stop-db

help: ## Show this help message
	@echo "CoolAi - Health Social App"
	@echo ""
	@echo "Commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install all dependencies
	pnpm install

build: ## Build all packages and apps
	pnpm build

test: ## Run all tests
	pnpm test

lint: ## Run linters
	pnpm lint

type-check: ## Run type checks
	pnpm type-check

clean: ## Clean build artifacts
	pnpm clean

dev: ## Start development servers
	pnpm dev

start-db: ## Start local database with Docker
	docker-compose up -d postgres redis

stop-db: ## Stop local database
	docker-compose down
