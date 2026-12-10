# Molde de API REST — Spring Boot

Projeto didático original inspirado na organização de https://github.com/emilybrtt/pf-projeto-software (branch main). Usa Java 25, Spring Boot 4.1.2, Maven, PostgreSQL, Auth0, JWT, Swagger e Docker. Versões espelham as declaradas no repositório; build e integração não executados neste ambiente.

## Iniciar
1. Copie `.env.example` para `.env`, troque a senha e configure Auth0: crie uma API própria (Identifier = AUTH0_AUDIENCE), configure o issuer com barra final e a claim de roles no access token (por exemplo, via Action no Auth0). A claim deve conter uma lista de strings como `["ADMIN"]` para administradores.
2. Execute `docker compose up --build`.
3. Acesse http://localhost:8080/swagger-ui/index.html e use Authorize com um access token válido emitido para a sua API. Não use ID token.
4. Alternativamente, execute `docker compose up -d postgres`, exporte as variáveis do `.env` para o ambiente do processo Java e use `mvn spring-boot:run` (JDK 25 e Maven instalados).
5. `mvn test` executa os testes unitários sem banco ou Auth0.

## Rotas
| Método | Caminho | Status de sucesso | Regra |
|---|---|---|---|
| POST | /recursos | 201 | autenticado |
| GET | /recursos | 200 | autenticado |
| GET | /recursos/{id} | 200 | autenticado |
| PUT | /recursos/{id} | 200 | apenas criador |
| DELETE | /recursos/{id} | 204 | ADMIN |

Corpo de POST e PUT: `{"nome":"Exemplo","descricao":"Descrição"}`. A identidade `criadoPor` vem do `sub` do JWT; não é aceita no DTO. As regras de leitura global, edição pelo criador e exclusão administrativa são exemplos de negócio; adapte conforme o enunciado. O handler padroniza erros de negócio, validação e JSON inválido; respostas de autenticação/autorização da cadeia de filtros usam o comportamento padrão de Spring Security.

## Adaptar a outro domínio
- Renomeie `recursos`, `Recurso` e `/recursos` para a entidade do projeto. Atualize imports e os matchers de segurança.
- Modifique os atributos na entidade e nos DTOs, bem como as validações.
- Coloque regras de negócio no Service, consultas adicionais no Repository e rotas no Controller.
- Adapte os testes e as regras de acesso. Para vários domínios, crie novos pacotes com a mesma estrutura.
- CI executa `mvn verify`; não há deploy automático sem configuração de infraestrutura. Para EC2, configure registry, rede, variáveis de ambiente seguras, HTTPS e secrets antes de criar a etapa de deploy. Em produção use migrações (Flyway/Liquibase), `DDL_AUTO=validate`, senha forte e restrição de acesso. Não versionar `.env`.
