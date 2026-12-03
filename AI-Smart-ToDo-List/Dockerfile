# Stage 1: Build and publish the ASP.NET Core 10 MVC application
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore dependencies first for better Docker layer caching
COPY AIToDoList/AIToDoList.csproj AIToDoList/
RUN dotnet restore AIToDoList/AIToDoList.csproj

# Copy the rest of the source code and publish
COPY AIToDoList/ AIToDoList/
WORKDIR /src/AIToDoList
RUN dotnet publish AIToDoList.csproj -c Release -o /app/publish /p:UseAppHost=false

# Stage 2: Lightweight ASP.NET Core 10 runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .
# Ensure SQLite can create and write aitodolist.db inside /app
RUN chmod 777 /app

EXPOSE 8080

# Bind to the hosting platform's PORT variable (Render/Railway/Fly) or default to 8080
ENTRYPOINT ["sh", "-c", "dotnet AIToDoList.dll --urls http://0.0.0.0:${PORT:-8080}"]
