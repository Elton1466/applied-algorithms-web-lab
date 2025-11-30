# Detecção de Plágio via Cosseno de Semelhança

Este projeto implementa um sistema de detecção de similaridade textual utilizando conceitos de **Álgebra Linear** (Modelo de Espaço Vetorial) e **Processamento de Linguagem Natural (NLP)**.

O software converte textos em vetores numéricos $R^n$ utilizando a métrica **TF-IDF** (calculada manualmente) e determina o grau de plágio através do **Cosseno do Ângulo** entre esses vetores.

> **Disciplina:** SPOMVAL - Vetores, Geometria Analítica e Álgebra Linear  
> **Instituição:** IFSP - Câmpus São Paulo  
> **Docente:** Profa. Josceli

## 📋 Funcionalidades

* **Cálculo Manual de TF-IDF:** Implementação da lógica de ponderação estatística sem uso de bibliotecas de "caixa preta" para o cálculo matemático.
* **Álgebra Linear Pura:** Funções próprias para cálculo de Produto Escalar e Norma Euclidiana.
* **Tratamento Linguístico:** Normalização de texto e remoção de *stopwords* (via NLTK).
* **3 Modos de Entrada:** Digitação manual, leitura de arquivos `.txt` ou cenários de teste pré-definidos.

## 🛠️ Pré-requisitos

Para executar este projeto, você precisará ter instalado:

* [Python 3.8+](https://www.python.org/downloads/)
* Biblioteca `nltk`

## 🚀 Instalação e Configuração

1.  **Clone o repositório** (ou baixe os arquivos):
    ```bash
    git clone https://github.com/joaogust/SPOMVAL_Detector-de-Plagios.git
    cd SPOMVAL_Detector-de-Plagios
    ```

2.  **Instale a dependência do NLTK:**
    ```bash
    pip install nltk
    ```

3.  **Baixe o dicionário de stopwords:**
    O projeto utiliza o corpus de palavras irrelevantes em português. Execute o comando abaixo no seu terminal para baixá-lo:
    ```bash
    python -m nltk.downloader stopwords
    ```

## ▶️ Como Executar

Certifique-se de estar na pasta do projeto e execute o arquivo principal:

```bash
python detector-de-plagio.py