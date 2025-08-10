# 🔐 Criptografía CLI

Una herramienta de línea de comandos completa para operaciones criptográficas que implementa los algoritmos SHA256, Keccak256, AES y RSA.

## ✨ Características

- **🔐 Algoritmos de Hash**: SHA256 y Keccak256 (SHA3-256)
- **🔑 Generación de Claves**: RSA (2048/4096 bits) y AES (128/192/256 bits)
- **✍️ Firmas Digitales**: RSA y HMAC-SHA256
- **🔒 Encriptación**: AES en modo CBC
- **📁 Soporte para Archivos**: Generación de hash SHA256 desde archivos
- **🧪 Suite de Pruebas**: Pruebas automáticas de todas las funcionalidades
- **💻 CLI Intuitivo**: Interfaz de línea de comandos fácil de usar

## 🚀 Instalación

1. **Clonar o descargar el proyecto**
2. **Instalar dependencias** (opcional, ya que usa módulos nativos de Node.js):
   ```bash
   npm install
   ```

## 📋 Requisitos

- Node.js 14.0 o superior
- Módulos nativos de criptografía de Node.js

## 🎯 Uso

### Comandos Principales

#### Hash
```bash
# Generar hash SHA256 de texto
node index.js sha256 "Hola Mundo"

# Generar hash SHA256 de archivo
node index.js sha256 --file documento.txt

# Generar hash Keccak256
node index.js keccak256 "Texto de prueba"
```

#### Generación de Claves
```bash
# Generar par de claves RSA (2048 bits por defecto)
node index.js generate-rsa

# Generar par de claves RSA de 4096 bits
node index.js generate-rsa --size 4096

# Generar clave AES (256 bits por defecto)
node index.js generate-aes

# Generar clave AES de 128 bits
node index.js generate-aes --size 128
```

#### Firmas Digitales
```bash
# Firmar con SHA256 HMAC
node index.js sign-sha256 "Mensaje" "clave-secreta"

# Firmar con RSA
node index.js sign-rsa "Mensaje" rsa_private.pem

# Verificar firma SHA256
node index.js verify-sha256 "Mensaje" "firma" "clave-secreta"

# Verificar firma RSA
node index.js verify-rsa "Mensaje" "firma" rsa_public.pem
```

#### Encriptación
```bash
# Encriptar con AES
node index.js encrypt-aes "Texto secreto" "clave-aes" "iv-aes"

# Desencriptar con AES
node index.js decrypt-aes "texto-encriptado" "clave-aes" "iv-aes"
```

#### Pruebas
```bash
# Ejecutar todas las pruebas
node index.js test

# Ejecutar archivo de pruebas independiente
node test.js
```

### Ayuda
```bash
# Mostrar ayuda completa
node index.js --help
node index.js -h
```

## 📁 Estructura del Proyecto

```
criptography/
├── index.js          # CLI principal
├── crypto-utils.js   # Funciones criptográficas
├── test.js          # Suite de pruebas independiente
├── package.json     # Configuración del proyecto
└── README.md        # Este archivo
```

## 🔧 Funciones Disponibles

### CryptoUtils Class

#### Hash Functions
- `generateSHA256(data)` - Hash SHA256 de string
- `generateSHA256FromFile(filePath)` - Hash SHA256 de archivo
- `generateKeccak256(data)` - Hash Keccak256 (SHA3-256)

#### RSA Functions
- `generateRSAKeyPair(keySize)` - Generar par de claves RSA
- `signWithRSA(data, privateKey)` - Firmar con RSA
- `verifyRSASignature(data, signature, publicKey)` - Verificar firma RSA

#### AES Functions
- `generateAESKey(keySize)` - Generar clave AES
- `generateAESIV()` - Generar IV para AES
- `encryptWithAES(data, key, iv)` - Encriptar con AES
- `decryptWithAES(encryptedData, key, iv)` - Desencriptar con AES

#### SHA256 HMAC Functions
- `signWithSHA256(data, secretKey)` - Firmar con HMAC-SHA256
- `verifySHA256Signature(data, signature, secretKey)` - Verificar firma HMAC-SHA256

## 🧪 Ejecutar Pruebas

### Pruebas Automáticas
```bash
node index.js test
```

### Pruebas Independientes
```bash
node test.js
```

Las pruebas incluyen:
- ✅ Validación de algoritmos de hash
- ✅ Generación y validación de claves RSA
- ✅ Encriptación/Desencriptación AES
- ✅ Firmas y verificación RSA
- ✅ Firmas y verificación HMAC-SHA256
- ✅ Manejo de errores y casos límite

## 📝 Ejemplos de Uso

### Ejemplo 1: Flujo Completo RSA
```bash
# 1. Generar claves
node index.js generate-rsa --size 4096

# 2. Firmar mensaje
node index.js sign-rsa "Mensaje importante" rsa_private.pem

# 3. Verificar firma
node index.js verify-rsa "Mensaje importante" "firma-generada" rsa_public.pem
```

### Ejemplo 2: Flujo Completo AES
```bash
# 1. Generar clave e IV
node index.js generate-aes --size 256

# 2. Encriptar mensaje
node index.js encrypt-aes "Mensaje secreto" $(cat aes_key.txt) $(cat aes_iv.txt)

# 3. Desencriptar mensaje
node index.js decrypt-aes "texto-encriptado" $(cat aes_key.txt) $(cat aes_iv.txt)
```

### Ejemplo 3: Verificación de Integridad de Archivo
```bash
# 1. Generar hash del archivo
node index.js sha256 --file documento.pdf

# 2. Verificar integridad (comparar manualmente)
node index.js sha256 --file documento.pdf
```

## ⚠️ Consideraciones de Seguridad

- **Claves RSA**: Las claves privadas se guardan en archivos locales. Manténgalas seguras.
- **Claves AES**: Las claves se generan aleatoriamente y se guardan en archivos de texto.
- **IV**: Siempre use un IV único para cada operación AES.
- **Firmas**: Verifique siempre las firmas antes de confiar en los datos.

## 🐛 Solución de Problemas

### Error: "Cannot find module 'crypto'"
- Asegúrese de usar Node.js 14+ que incluye módulos criptográficos nativos.

### Error: "Invalid key size"
- RSA: Use solo 2048 o 4096 bits
- AES: Use solo 128, 192 o 256 bits

### Error: "File not found"
- Verifique que la ruta del archivo sea correcta
- Use rutas absolutas si es necesario

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Cree una rama para su feature
3. Commit sus cambios
4. Push a la rama
5. Abra un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Vea el archivo LICENSE para más detalles.

## 👨‍💻 Autor

**Edison Inc** - Desarrollador de herramientas criptográficas

---

**Nota**: Esta herramienta está diseñada para fines educativos y de desarrollo. Para uso en producción, considere implementar medidas de seguridad adicionales y auditorías de código.
