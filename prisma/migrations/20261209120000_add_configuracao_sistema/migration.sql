-- CreateTable (aditiva: tabela nova, nasce vazia; sem registro vale o padrão atual do código)
CREATE TABLE "ConfiguracaoSistema" (
    "chave" TEXT NOT NULL,
    "valor" TEXT NOT NULL,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConfiguracaoSistema_pkey" PRIMARY KEY ("chave")
);
