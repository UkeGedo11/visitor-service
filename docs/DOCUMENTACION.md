# Documentación Técnica del Proyecto: Sistema de Gestión de Visitantes - Clínica Santa María

Este documento recopila todos los requisitos y diseños del sistema desarrollados conforme a las especificaciones del PDF del Trabajo Colaborativo Contextualizado (TCC).

---

## 1. Descripción del Proyecto
El **Sistema de Gestión de Visitantes** de la **Clínica Santa María** es un microservicio robusto diseñado para registrar, monitorear y administrar el acceso de personas externas a las diferentes áreas de la clínica (Urgencias, Hospitalización, UCI, Consulta Externa, etc.). Permite registrar ingresos de visitantes, modificar su información de acceso, realizar la salida inmediata (Checkout) o eliminar registros. Adicionalmente, cuenta con un Dashboard analítico en tiempo real que mide la afluencia de personas para mejorar la seguridad y la logística hospitalaria.

---

## 2. Requisitos del Proyecto

### Requisitos Funcionales
* **RF-01: Registro de Visitante (Ingreso):** El sistema debe permitir registrar un nuevo visitante ingresando su Nombre Completo, Documento de Identidad (obligatorio), Teléfono, Área a visitar (obligatorio) y el Motivo de la visita.
* **RF-02: Control de Salidas (Checkout):** El sistema debe permitir marcar la hora de salida de un visitante activo de manera inmediata, cambiando su estado a "COMPLETADO" y guardando la marca temporal exacta.
* **RF-03: Dashboard Analítico:** El panel debe mostrar en tiempo real la cantidad de visitantes totales del día, los visitantes activos en el edificio y las salidas registradas hoy, junto con un gráfico de distribución por áreas médicas.
* **RF-04: CRUD Completo:** El recepcionista debe poder buscar, editar datos del visitante si cometió un error o eliminar registros.

### Requisitos No Funcionales
* **RNF-01: Arquitectura Limpia (Hexagonal):** El core del negocio debe estar completamente aislado de los frameworks (Spring Boot) y motores de persistencia.
* **RNF-02: Base de Datos Embebida:** Uso de SQLite para simplificar la infraestructura y la portabilidad del microservicio.
* **RNF-03: Interfaz Gráfica (Web SPA):** La interfaz debe ser una SPA interactiva y moderna de alto rendimiento, servida directamente por el microservicio Spring Boot.
* **RNF-04: Diseño Estético Superior:** Interfaz con diseño oscuro de alto contraste y componentes translúcidos (Glassmorphism) para ofrecer una experiencia de usuario premium.

---

## 3. Metodología Ágil (Scrum)
El desarrollo del proyecto se planificó en un Sprint de 2 semanas estructurado de la siguiente forma:

* **Product Backlog:**
  1. Configuración del esqueleto de Arquitectura Hexagonal y persistencia SQLite.
  2. Implementación de Casos de Uso del Dominio (CRUD y Dashboard).
  3. Creación de los adaptadores de API REST.
  4. Diseño e integración de la interfaz web SPA premium.
  5. Documentación técnica y Uml.

---

## 4. Diagramas UML

### A. Diagrama de Casos de Uso (PlantUML)
```plantuml
@startuml
left to right direction
skinparam actorStyle awesome

actor "Recepcionista / Control" as Recepcionista

rectangle "Sistema Clínica Santa María" {
  usecase "Autenticar Usuario / Iniciar Sesión" as UC6
  usecase "Registrar Ingreso de Visitante" as UC1
  usecase "Modificar Datos de Visita" as UC2
  usecase "Registrar Salida (Checkout)" as UC3
  usecase "Eliminar Registro" as UC4
  usecase "Visualizar Dashboard Informativo" as UC5
}

Recepcionista --> UC6
Recepcionista --> UC1
Recepcionista --> UC2
Recepcionista --> UC3
Recepcionista --> UC4
Recepcionista --> UC5
@enduml
```

### B. Diagrama Entidad-Relación (Base de Datos)
```plantuml
@startuml
entity "visitors" {
  * id : INTEGER [PK, AUTOINCREMENT]
  --
  * full_name : VARCHAR(255)
  * document_number : VARCHAR(255)
  phone_number : VARCHAR(255)
  reason : VARCHAR(255)
  target_area : VARCHAR(255)
  entry_time : TIMESTAMP
  exit_time : TIMESTAMP
  status : VARCHAR(255)
}
@enduml
```

### C. Arquitectura Hexagonal (Diseño de Capas)
```plantuml
@startuml
skinparam componentStyle uml2

package "Infraestructura (Adaptadores)" {
  [AuthController] as auth_ctrl
  [VisitorController] as visitor_ctrl
  [VisitorRepositoryAdapter] as repo_adapter
}

package "Aplicación (Puertos)" {
  () "VisitorUseCase (Inbound Port)" as in_port
  () "VisitorRepositoryPort (Outbound Port)" as out_port
  [VisitorService] as service
}

package "Dominio" {
  [Visitor] as model
  [DashboardStats] as stats
}

visitor_ctrl --> in_port
in_port - service
service --> out_port
repo_adapter - out_port

service ..> model
service ..> stats
repo_adapter ..> model
visitor_ctrl ..> model
visitor_ctrl ..> stats
@enduml
```

### D. Diagrama de Componentes
```plantuml
@startuml
package "Capa de Presentación UI (SPA)" {
  [index.html / CSS / JS] as UI
}

package "Capa de Infraestructura (Adaptadores)" {
  [AuthController] as AuthController
  [VisitorController] as Controller
  [VisitorRepositoryAdapter] as PersistenceAdapter
}

package "Capa de Aplicación" {
  [VisitorUseCase] as InPort
  [VisitorService] as Service
  [VisitorRepositoryPort] as OutPort
}

database "SQLite (visitors.db)" as DB

UI --> AuthController : POST login
UI --> Controller : REST HTTP JSON
Controller ..> InPort : Llama
InPort <|.. Service : Implementa
Service ..> OutPort : Llama
OutPort <|.. PersistenceAdapter : Implementa
PersistenceAdapter --> DB : JDBC / JPA
@enduml
```

### E. Diagrama de Despliegue
```plantuml
@startuml
node "Cliente Browser" {
  component "Single Page Application" as spa
}

node "Servidor del Sistema" {
  component "Visitor Service (Spring Boot App)" as app
  database "SQLite File (visitors.db)" as db
  app ..> db : Embedded JDBC Connection
}

spa --> app : HTTP REST (Port 8080)
@enduml
```

---

## 5. Pruebas y Colección de Endpoints (REST API)

Los endpoints REST expuestos en el puerto `8080` son:

1. **Autenticación (Login):** `POST http://localhost:8080/api/auth/login`
   * Body (JSON):
     ```json
     {
       "username": "admin",
       "password": "admin"
     }
     ```
   * Response (JSON - 200 OK):
     ```json
     {
       "status": "success",
       "token": "santa-maria-session-token-xyz789",
       "role": "Recepción / Control"
     }
     ```
2. **Obtener Todos:** `GET http://localhost:8080/api/visitors`
3. **Obtener por ID:** `GET http://localhost:8080/api/visitors/{id}`
4. **Estadísticas del Dashboard:** `GET http://localhost:8080/api/visitors/dashboard`
5. **Registrar Ingreso:** `POST http://localhost:8080/api/visitors`
   * Body (JSON):
     ```json
     {
       "fullName": "Mariana Gómez",
       "documentNumber": "1098765432",
       "phoneNumber": "3219876543",
       "targetArea": "Unidad de Cuidados Intensivos (UCI)",
       "reason": "Visita familiar habitual"
     }
     ```
6. **Checkout (Salida):** `PUT http://localhost:8080/api/visitors/{id}/checkout`
7. **Modificar:** `PUT http://localhost:8080/api/visitors/{id}`
8. **Eliminar:** `DELETE http://localhost:8080/api/visitors/{id}`
