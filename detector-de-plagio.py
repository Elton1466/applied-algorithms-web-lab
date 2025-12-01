# --- Bibliotecas Nativas ---
import os           # Interação com sistema (limpar tela, arquivos)
import math         # Funções matemáticas (log, raiz)
import unicodedata  # Normalização de texto (remoção de acentos)

# --- Bibliotecas Externas ---
# Requer instalação: pip install nltk
from nltk.corpus import stopwords 

# --- Configuração de Cores (ANSI) ---
class Cores:
    RESET = "\033[0m"
    BOLD = "\033[1m"
    AZUL = "\033[94m"      # < 1%
    VERDE = "\033[92m"     # 1-24%
    AMARELO = "\033[93m"   # 25-49%
    LARANJA = "\033[33m"   # 50-74% 
    VERMELHO = "\033[91m"  # 75-100%
    TITULO = "\033[1;36m"  # Ciano Brilhante

def limpar_tela():
    os.system('cls' if os.name == 'nt' else 'clear')

def imprimir_cabecalho(texto):
    print(f"\n{Cores.TITULO}{'=' * 50}")
    print(f"{texto:^50}")
    print(f"{'=' * 50}{Cores.RESET}\n")

# --- Pergunta ao usuário qual deve ser a opção de entrada para os textos ---
def opcoes_entrada_texto():
    while True:
        limpar_tela()
        print(f"{Cores.TITULO}{'=' * 50}")
        print(f"{'SISTEMA DE ANÁLISE DE TEXTOS':^50}")
        print(f"{'=' * 50}{Cores.RESET}")
        print("\nComo você deseja inserir os dados?\n")
        print(f"  [{Cores.VERDE}1{Cores.RESET}]   Digitar texto manualmente")
        print(f"  [{Cores.VERDE}2{Cores.RESET}]   Carregar de arquivo .txt")
        print(f"  [{Cores.VERDE}3{Cores.RESET}]   Usar textos padrão de teste")
        print(f"\n{'-' * 50}")
        
        opcao = input("Escolha uma opção: ")

        if opcao in ("1", "2", "3"):
            return opcao
        else:
            print(f"\n{Cores.VERMELHO}Opção inválida! Pressione Enter...{Cores.RESET}")
            input()


# Função para solicitar os textos
def solicitar_texto(numero_texto, modo):
    
    # Inserir o texto manualmente
    if modo == "1":
        print(f"{Cores.BOLD}Digite o {numero_texto} texto:{Cores.RESET}")
        return input("> ")
    
    # Inserir por meio de arquivo .txt
    if modo == "2":
        while True:
            caminho = input(f"Informe o caminho do arquivo para o {numero_texto} texto: ")
            try:
                with open(caminho, "r", encoding="utf-8") as f:
                    return f.read()
            except Exception as e:
                print(f"{Cores.VERMELHO}Erro ao abrir arquivo: {e}{Cores.RESET}")
                print("Tente novamente.\n")
    
    # Utilizar textos pré definidos
    if modo == "3":
        textos_pre_definidos = {
            "primeiro": "O coração é um órgão vital para a saúde e a vida. A função principal do coração é bombear o sangue para todo o corpo. O bombeamento contínuo do coração garante que o oxigênio chegue a cada célula. Manter a saúde do coração é crucial. Uma boa saúde cardíaca garante uma vida mais longa. Portanto, cuidar do órgão coração é fundamental para a saúde humana.",
            "segundo": "O coração é um órgão chave para a saúde e a existência. A tarefa primordial do coração é impulsionar o sangue por todo o organismo. O impulso constante do coração assegura que o oxigênio alcance toda célula. Preservar a saúde do coração é essencial. Uma excelente saúde cardíaca garante uma existência melhor. Assim, zelar pelo órgão coração é necessário para a saúde geral.",
            "terceiro": "O sol é a fonte principal de energia para as plantas. As plantas utilizam a luz do sol no processo de fotossíntese. A fotossíntese é o processo onde as plantas convertem luz em alimento. O sol é indispensável para que o processo da fotossíntese ocorra. Sem o sol, as plantas não produziriam alimento. Portanto, a energia do sol sustenta a vida das plantas."
        }

        return textos_pre_definidos[numero_texto]

def remover_acentos(texto):
    # Remove acentuação de um texto
    nfkd = unicodedata.normalize('NFKD', texto)
    return ''.join([c for c in nfkd if not unicodedata.combining(c)])

# Função que propões reunir as 5 palavras mais frequentes em um texto
# Retorna um dicionário com 5 registros, sendo: "palavra": frequencia
def calcular_tf(texto):
    # Lista de 220 stop words em lower case
    
    lista_stop_words = stopwords.words('portuguese')

    stop_words = set([remover_acentos(palavra) for palavra in lista_stop_words])

    dicionario = {}

    pontuacao = ",!?.;/()[]\'\"\\"

    for p in pontuacao:
        texto = texto.replace(p, " ")

    # Itera pelas palavras do texto, eliminando pontuação, stop words e formatando em lower case
    for palavra in texto.split():
        palavra_lower = remover_acentos(palavra.lower())

        #filtra stop words e palavras com apenas 1 caractere
        if palavra_lower not in stop_words and len(palavra_lower) > 1:
            # Contagem bruta
            dicionario[palavra_lower] = dicionario.get(palavra_lower, 0) + 1
    
    return dicionario
    
def exibir_top5_palavras(dicionario_top5, numero_texto):
    print(f"Top 5 palavras - Texto {numero_texto}:")

    for palavra, frequencia in dicionario_top5.items():
        print(f"  - {palavra}: {frequencia}")
    
    print()

def aplicar_tdidf_e_filtrar_top5(dicionario_texto1, dicionario_texto2, dicionario_texto3):
    # Aplica o TD-IDF para cada palavra no vocabulário e filtra as 5 palavras com maior valor de TD-IDF em cada texto
    # Retorna três dicionários, um para cada texto, contendo as 5 palavras com maior valor de TD-IDF e suas respectivas frequências
    
    # Lista com todos os dicionários 
    vocabulario = [dicionario_texto1, dicionario_texto2, dicionario_texto3]
    
    total_textos = 3 # Total de textos analisados

    todas_palavras = set(dicionario_texto1.keys()) | (set(dicionario_texto2.keys())) | (set(dicionario_texto3.keys()))

    # Dicionários para armazenar o resultado do TD-IDF para cada texto
    tdidf_texto1 = {}
    tdidf_texto2 = {}
    tdidf_texto3 = {}

    for palavra in todas_palavras:
        # ========== Calcula TF-IDF para cada palavra ==========
        
        # Conta quantas vezes a palavra aparece
        freq_doc = 0
        for dicionario in vocabulario:
            if palavra in dicionario:
                freq_doc += 1
        
        # IDF = log(total de documentos / número de documentos com a palavra)
        # Adiciona 1 para evitar divisão por zero
        idf = math.log10(total_textos / freq_doc) 

        # ========== Calcula TF-IDF para cada texto ==========

        if palavra in dicionario_texto1:   
            tdidf_texto1[palavra] = dicionario_texto1[palavra] * idf
        
        if palavra in dicionario_texto2:
            tdidf_texto2[palavra] = dicionario_texto2[palavra] * idf
        
        if palavra in dicionario_texto3:
            tdidf_texto3[palavra] = dicionario_texto3[palavra] * idf
    
    # Filtragem do TOP 5
    # Agora que temos o peso real do TD-IDF para cada palavra em cada texto, podemos filtrar as 5 palavras com maior valor de TD-IDF em cada texto
    top5_texto1 = dict(sorted(tdidf_texto1.items(), key=lambda item: item[1], reverse=True)[:5])
    top5_texto2 = dict(sorted(tdidf_texto2.items(), key=lambda item: item[1], reverse=True)[:5])
    top5_texto3 = dict(sorted(tdidf_texto3.items(), key=lambda item: item[1], reverse=True)[:5])

    return top5_texto1, top5_texto2, top5_texto3

def calcular_produto_escalar(vetor_a, vetor_b):
    # Calcula o produto escalar entre dois vetores
    # (vetor_a[0] * vetor_b[0]) + (vetor_a[1] * vetor_b[1]) + ...
    
    produto_escalar = 0
    # Multiplica os elementos correspondentes dos vetores e soma os resultados
    for i, j in zip(vetor_a, vetor_b):
        produto_escalar += i * j
    
    return produto_escalar

def calcular_magnitude(vetor):
    # Calcula a magnitude do vetor
    # ||vetor|| = √(vetor[0]² + vetor[1]² + ...)

    resultado = 0
    for elemento in vetor:
        resultado += elemento ** 2
        
    # Raiz quadrada da soma dos quadrados dos elementos do vetor
    return pow(resultado, 0.5)

def calcular_similaridade_cossenos(vetor_a, vetor_b):
    # Similaridade de cossenos (CS) = (A . B) / (||A|| ||B||)
    # Calcula (A . B)
    produto_escalar = calcular_produto_escalar(vetor_a, vetor_b)

    # Calcula ||A||
    magnitude_a = calcular_magnitude(vetor_a)

    # Calcula ||B||
    magnitude_b = calcular_magnitude(vetor_b)

    # Evita divisão por zero
    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0
    
    similaridade = produto_escalar / (magnitude_a * magnitude_b)

    # Trata casos em que a similaridade ultrapassa os limites esperados
    if similaridade > 1:
        return 1.0
    if similaridade < 0:
        return 0.0
    
    # Calcula (A . B) / (||A|| ||B||)
    # Retorna a porcentagem de semelhança entre os textos
    return similaridade  
    
# Essa função propõe definir mensagens indicando o nível de plágio, com base na porcentagem calculada a partir da similaridade de cossenos
def niveis_plagio(porcentagem):
    if 0 <= porcentagem < 1:
        mensagem = "Nenhuma correspondência foi detectada entre os textos. O conteúdo de um original em relação ao outro."
        cor = Cores.AZUL
    elif 1 <= porcentagem < 25:
        mensagem = "Correspondência MÍNIMA entre os textos. Baixo nível de similaridade, não sendo considerado plágio."
        cor = Cores.VERDE
    elif 25 <= porcentagem < 50:
        mensagem = "Correspondência MODERADA entre os textos. Há certa similaridade entre eles, mas não é considerado plágio."
        cor = Cores.AMARELO
    elif 50 <= porcentagem < 75:
        mensagem = "Correspondência SUBSTANCIAL entre os textos. Alto risco de plágio, devido ao conteúdo significativamente similar ao original."
        cor = Cores.LARANJA
    elif 75 <= porcentagem <= 100:
        mensagem = "Correspondência ALTA entre os textos. Forte evidência de plágio direto ou cópia."
        cor = Cores.VERMELHO
    else:
        mensagem = "Erro. Porcentagem de similaridade está fora da faixa de 0 a 100%."
        cor = Cores.RESET
        
    return mensagem, cor
    
def verificar_plagio(vocabulario):
    vetor_frequencias_texto1 = []
    vetor_frequencias_texto2 = []
    vetor_frequencias_texto3 = []

    # Monta os vetores com as frequências de cada texto
    for frequencias in vocabulario.values():
        vetor_frequencias_texto1.append(frequencias[0])
        vetor_frequencias_texto2.append(frequencias[1])
        vetor_frequencias_texto3.append(frequencias[2])
        
    # Chama o método que calcula a similaridade de cossenos, com base nos vetores que representam as frequencias de cada palavra nos textos
    # Primeiro, compara o texto 1 (original) com o texto 2 (plágio)
    porcentagem_plagio_texto1_texto2 = calcular_similaridade_cossenos(vetor_frequencias_texto1, vetor_frequencias_texto2) * 100

    # Compara o texto 1 (original) com o texto 3 (alternativo)
    porcentagem_plagio_texto1_texto3 = calcular_similaridade_cossenos(vetor_frequencias_texto1, vetor_frequencias_texto3) * 100

    # Função auxiliar para imprimir bonitinho
    def imprimir_resultado(titulo, porcentagem):
        mensagem, cor = niveis_plagio(porcentagem)
        print(f"{Cores.BOLD}{titulo}{Cores.RESET}")
        # AQUI ESTÁ A MÁGICA: A porcentagem é colorida com a variável 'cor'
        print(f"- Similaridade: {cor}{porcentagem:.2f}%{Cores.RESET}")
        print(f"- Análise: {mensagem}\n")

    print("-" * 50)
    imprimir_resultado("Comparação: Texto 1 (Original) vs Texto 2", porcentagem_plagio_texto1_texto2)
    print("-" * 50)
    imprimir_resultado("Comparação: Texto 1 (Original) vs Texto 3", porcentagem_plagio_texto1_texto3)
    print("-" * 50)

def criar_vocabulario(top5_texto1, top5_texto2, top5_texto3):
    # Cria o vocabulário com a combinação das principais palavras encontradas e a frequência delas em cada um dos textos
    vocabulario = {}

    # Cria um conjunto com todas as palavras únicas presentes nos Top 5 dos três textos
    todas_palavras = set(top5_texto1.keys()) | set(top5_texto2.keys()) | set(top5_texto3.keys())

    for palavra in todas_palavras:
        # Para cada palavra, busca o score TF-IDF no dicionário de cada texto.
        # Se a palavra não estiver entre as Top 5 daquele texto, o valor é 0.0

        freq_texto1 = top5_texto1.get(palavra, 0)
        freq_texto2 = top5_texto2.get(palavra, 0)
        freq_texto3 = top5_texto3.get(palavra, 0)

        # O valor no vocabulário será uma lista com os scores nos 3 textos
        # Exemplo: "sol": [0.12, 0.0, 0.045]
        vocabulario[palavra] = (freq_texto1, freq_texto2, freq_texto3)
    
    return vocabulario

if __name__ == "__main__":

    limpar_tela()
    imprimir_cabecalho("SISTEMA DE DETECÇÃO DE PLÁGIO")

    print(f"{Cores.BOLD}Instruções:{Cores.RESET}")
    print("- Forneça 3 textos para análise comparativa.")
    print("- O sistema indicará o percentual de semelhança (Cosseno).")
    print("\nPressione Enter para começar...")
    input()

    # Solicita o modo como os textos serão informados
    opcao = opcoes_entrada_texto()

    # Solicita as entradas dos textos
    texto1 = solicitar_texto("primeiro", opcao)
    texto2 = solicitar_texto("segundo", opcao)
    texto3 = solicitar_texto("terceiro", opcao)
    
    imprimir_cabecalho("TEXTOS CARREGADOS")
    # Exibe os textos
    print(f"{Cores.AZUL}Texto 1:{Cores.RESET} {texto1[:100]}...")
    print(f"{Cores.AZUL}Texto 2:{Cores.RESET} {texto2[:100]}...")
    print(f"{Cores.AZUL}Texto 3:{Cores.RESET} {texto3[:100]}...")

    imprimir_cabecalho("PRINCIPAIS PALAVRAS (TF-IDF)")
    # Calcula a frequência das palavras em cada texto
    dicionario_1 = calcular_tf(texto1)
    dicionario_2 = calcular_tf(texto2)
    dicionario_3 = calcular_tf(texto3)

    # Aplica o TD-IDF e filtra as 5 palavras mais relevantes em cada texto
    top5_tf_idf_texto1, top5_tf_idf_texto2, top5_tf_idf_texto3 = aplicar_tdidf_e_filtrar_top5(dicionario_1, dicionario_2, dicionario_3)

    # Exibe as palavras mais frequentes em cada texto
    exibir_top5_palavras(top5_tf_idf_texto1, 1)
    exibir_top5_palavras(top5_tf_idf_texto2, 2)
    exibir_top5_palavras(top5_tf_idf_texto3, 3)

    imprimir_cabecalho("RESULTADO DA ANÁLISE")
    
    # Cria o vocabulario com a combinação das principais palavras encontradas e a frequência delas em cada um dos textos
    vocabulario = criar_vocabulario(top5_tf_idf_texto1, top5_tf_idf_texto2, top5_tf_idf_texto3)

    # Chama as funções responsáveis pelos cálculos e realiza a análise de similaridade dos textos1  
    verificar_plagio(vocabulario)

    print(f"\n{Cores.VERDE}Análise concluída com sucesso!{Cores.RESET}\n")