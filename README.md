# Система управления складом

Полнофункциональная система управления складом, построенная на ASP.NET Core и React.

## Технологический стек

### Backend

- ASP.NET Core Web API (.NET 9.0)
- Entity Framework Core
- SQL Server

### Frontend

- React 18
- TypeScript
- Material-UI (MUI)
- Axios для API
- React Router для навигации

### Настройка

1. Клонируйте репозиторий
2. Настройте строку подключения к базе данных в `appsettings.json`
3. Запустите backend:
   ```
   cd WarehouseManagement
   dotnet run
   ```
4. Запустите frontend:
   ```
   cd warehouse-management-client
   npm install
   npm start
   ```

## База данных

Приложение автоматически создаст базу данных при первом запуске.

## API Endpoints

- `/api/resources` - Управление ресурсами
- `/api/unitsofmeasure` - Управление единицами измерения
- `/api/clients` - Управление клиентами
- `/api/balances` - Просмотр баланса склада
- `/api/receiptdocuments` - Управление документами поступления
- `/api/shipmentdocuments` - Управление документами отгрузки
