#!/usr/bin/env node

import { CryptoUtils } from './crypto-utils.js';
import fs from 'fs';

/**
 * CLI principal para operaciones criptográficas
 */
class CryptoCLI {
  constructor() {
    this.args = process.argv.slice(2);
    this.command = this.args[0];
    this.options = this.args.slice(1);
  }

  /**
   * Muestra la ayuda del programa
   */
  showHelp() {
    console.log(`
🔐 CRIPTOGRAFÍA CLI - Herramienta de operaciones criptográficas

USO:
  node index.js <comando> [opciones]

COMANDOS DISPONIBLES:

  HASH:
    sha256 <texto|--file archivo>     Genera hash SHA256
    keccak256 <texto>                 Genera hash Keccak256 (SHA3-256)

  CLAVES:
    generate-rsa [--size 2048]        Genera par de claves RSA
    generate-aes [--size 256]         Genera clave AES

  FIRMAS:
    sign-sha256 <texto> <clave>       Firma con SHA256 HMAC
    sign-rsa <texto> <clave-privada>  Firma con RSA
    verify-sha256 <texto> <firma> <clave>     Verifica firma SHA256
    verify-rsa <texto> <firma> <clave-publica> Verifica firma RSA

  ENCRIPTACIÓN:
    encrypt-aes <texto> <clave> <iv>  Encripta con AES
    decrypt-aes <texto-encriptado> <clave> <iv> Desencripta con AES

  TEST:
    test                              Ejecuta todas las pruebas

EJEMPLOS:
  node index.js sha256 "Hola Mundo"
  node index.js sha256 --file documento.txt
  node index.js generate-rsa --size 4096
  node index.js sign-rsa "Mensaje" clave-privada.pem
  node index.js encrypt-aes "Secreto" clave-aes.txt iv.txt

OPCIONES:
  --help, -h                          Muestra esta ayuda
  --file <archivo>                    Especifica archivo para hash SHA256
  --size <tamaño>                     Tamaño de clave (128, 192, 256 para AES; 2048, 4096 para RSA)
`);
  }

  /**
   * Ejecuta el comando especificado
   */
  async execute() {
    try {
      if (!this.command || this.command === '--help' || this.command === '-h') {
        this.showHelp();
        return;
      }

      switch (this.command) {
        case 'sha256':
          await this.handleSHA256();
          break;
        case 'keccak256':
          this.handleKeccak256();
          break;
        case 'generate-rsa':
          this.handleGenerateRSA();
          break;
        case 'generate-aes':
          this.handleGenerateAES();
          break;
        case 'sign-sha256':
          this.handleSignSHA256();
          break;
        case 'sign-rsa':
          this.handleSignRSA();
          break;
        case 'verify-sha256':
          this.handleVerifySHA256();
          break;
        case 'verify-rsa':
          this.handleVerifyRSA();
          break;
        case 'encrypt-aes':
          this.handleEncryptAES();
          break;
        case 'decrypt-aes':
          this.handleDecryptAES();
          break;
        case 'test':
          await this.runTests();
          break;
        default:
          console.error(`❌ Comando desconocido: ${this.command}`);
          this.showHelp();
          process.exit(1);
      }
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
      process.exit(1);
    }
  }

  /**
   * Maneja comando SHA256
   */
  async handleSHA256() {
    if (this.options.length === 0) {
      throw new Error('Se requiere texto o archivo para generar hash SHA256');
    }

    if (this.options[0] === '--file') {
      if (this.options.length < 2) {
        throw new Error('Se requiere ruta del archivo después de --file');
      }
      const filePath = this.options[1];
      const hash = await CryptoUtils.generateSHA256FromFile(filePath);
      console.log(`🔐 Hash SHA256 del archivo "${filePath}":`);
      console.log(hash);
    } else {
      const text = this.options[0];
      const hash = CryptoUtils.generateSHA256(text);
      console.log(`🔐 Hash SHA256 de "${text}":`);
      console.log(hash);
    }
  }

  /**
   * Maneja comando Keccak256
   */
  handleKeccak256() {
    if (this.options.length === 0) {
      throw new Error('Se requiere texto para generar hash Keccak256');
    }
    const text = this.options[0];
    const hash = CryptoUtils.generateKeccak256(text);
    console.log(`🔐 Hash Keccak256 de "${text}":`);
    console.log(hash);
  }

  /**
   * Maneja generación de claves RSA
   */
  handleGenerateRSA() {
    let keySize = 2048;
    if (this.options.includes('--size')) {
      const sizeIndex = this.options.indexOf('--size');
      if (sizeIndex + 1 < this.options.length) {
        keySize = parseInt(this.options[sizeIndex + 1]);
        if (![2048, 4096].includes(keySize)) {
          throw new Error('Tamaño de clave RSA debe ser 2048 o 4096');
        }
      }
    }

    const { publicKey, privateKey } = CryptoUtils.generateRSAKeyPair(keySize);
    
    // Guardar claves en archivos
    fs.writeFileSync('rsa_public.pem', publicKey);
    fs.writeFileSync('rsa_private.pem', privateKey);
    
    console.log(`🔑 Par de claves RSA ${keySize} generado:`);
    console.log(`📁 Clave pública guardada en: rsa_public.pem`);
    console.log(`📁 Clave privada guardada en: rsa_private.pem`);
  }

  /**
   * Maneja generación de claves AES
   */
  handleGenerateAES() {
    let keySize = 256;
    if (this.options.includes('--size')) {
      const sizeIndex = this.options.indexOf('--size');
      if (sizeIndex + 1 < this.options.length) {
        keySize = parseInt(this.options[sizeIndex + 1]);
        if (![128, 192, 256].includes(keySize)) {
          throw new Error('Tamaño de clave AES debe ser 128, 192 o 256');
        }
      }
    }

    const key = CryptoUtils.generateAESKey(keySize);
    const iv = CryptoUtils.generateAESIV();
    
    // Guardar clave e IV en archivos
    fs.writeFileSync('aes_key.txt', key);
    fs.writeFileSync('aes_iv.txt', iv);
    
    console.log(`🔑 Clave AES ${keySize} generada:`);
    console.log(`📁 Clave guardada en: aes_key.txt`);
    console.log(`📁 IV guardado en: aes_iv.txt`);
  }

  /**
   * Maneja firma SHA256
   */
  handleSignSHA256() {
    if (this.options.length < 2) {
      throw new Error('Se requiere texto y clave para firmar con SHA256');
    }
    const text = this.options[0];
    const secretKey = this.options[1];
    const signature = CryptoUtils.signWithSHA256(text, secretKey);
    console.log(`✍️ Firma SHA256 de "${text}":`);
    console.log(signature);
  }

  /**
   * Maneja firma RSA
   */
  handleSignRSA() {
    if (this.options.length < 2) {
      throw new Error('Se requiere texto y clave privada para firmar con RSA');
    }
    const text = this.options[0];
    const privateKeyPath = this.options[1];
    
    try {
      const privateKey = fs.readFileSync(privateKeyPath, 'utf8');
      const signature = CryptoUtils.signWithRSA(text, privateKey);
      console.log(`✍️ Firma RSA de "${text}":`);
      console.log(signature);
    } catch (error) {
      throw new Error(`Error al leer clave privada: ${error.message}`);
    }
  }

  /**
   * Maneja verificación de firma SHA256
   */
  handleVerifySHA256() {
    if (this.options.length < 3) {
      throw new Error('Se requiere texto, firma y clave para verificar firma SHA256');
    }
    const text = this.options[0];
    const signature = this.options[1];
    const secretKey = this.options[2];
    
    const isValid = CryptoUtils.verifySHA256Signature(text, signature, secretKey);
    console.log(`🔍 Verificación de firma SHA256:`);
    console.log(`Texto: "${text}"`);
    console.log(`Firma: ${signature}`);
    console.log(`Resultado: ${isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
  }

  /**
   * Maneja verificación de firma RSA
   */
  handleVerifyRSA() {
    if (this.options.length < 3) {
      throw new Error('Se requiere texto, firma y clave pública para verificar firma RSA');
    }
    const text = this.options[0];
    const signature = this.options[1];
    const publicKeyPath = this.options[2];
    
    try {
      const publicKey = fs.readFileSync(publicKeyPath, 'utf8');
      const isValid = CryptoUtils.verifyRSASignature(text, signature, publicKey);
      console.log(`🔍 Verificación de firma RSA:`);
      console.log(`Texto: "${text}"`);
      console.log(`Firma: ${signature}`);
      console.log(`Resultado: ${isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
    } catch (error) {
      throw new Error(`Error al leer clave pública: ${error.message}`);
    }
  }

  /**
   * Maneja encriptación AES
   */
  handleEncryptAES() {
    if (this.options.length < 3) {
      throw new Error('Se requiere texto, clave e IV para encriptar con AES');
    }
    const text = this.options[0];
    const key = this.options[1];
    const iv = this.options[2];
    
    const encrypted = CryptoUtils.encryptWithAES(text, key, iv);
    console.log(`🔒 Texto encriptado con AES:`);
    console.log(encrypted);
  }

  /**
   * Maneja desencriptación AES
   */
  handleDecryptAES() {
    if (this.options.length < 3) {
      throw new Error('Se requiere texto encriptado, clave e IV para desencriptar con AES');
    }
    const encryptedText = this.options[0];
    const key = this.options[1];
    const iv = this.options[2];
    
    const decrypted = CryptoUtils.decryptWithAES(encryptedText, key, iv);
    console.log(`🔓 Texto desencriptado con AES:`);
    console.log(decrypted);
  }

  /**
   * Ejecuta todas las pruebas
   */
  async runTests() {
    console.log('🧪 Ejecutando pruebas criptográficas...\n');
    
    try {
      // Test SHA256
      console.log('1️⃣ Probando SHA256...');
      const sha256Hash = CryptoUtils.generateSHA256('test');
      console.log(`   Hash SHA256 de "test": ${sha256Hash}`);
      
      // Test Keccak256
      console.log('\n2️⃣ Probando Keccak256...');
      const keccakHash = CryptoUtils.generateKeccak256('test');
      console.log(`   Hash Keccak256 de "test": ${keccakHash}`);
      
      // Test RSA
      console.log('\n3️⃣ Probando RSA...');
      const rsaKeys = CryptoUtils.generateRSAKeyPair(2048);
      const testData = 'Mensaje de prueba RSA';
      const rsaSignature = CryptoUtils.signWithRSA(testData, rsaKeys.privateKey);
      const rsaValid = CryptoUtils.verifyRSASignature(testData, rsaSignature, rsaKeys.publicKey);
      console.log(`   Firma RSA generada: ${rsaSignature.substring(0, 50)}...`);
      console.log(`   Verificación RSA: ${rsaValid ? '✅' : '❌'}`);
      
      // Test AES
      console.log('\n4️⃣ Probando AES...');
      const aesKey = CryptoUtils.generateAESKey(256);
      const aesIV = CryptoUtils.generateAESIV();
      const testText = 'Mensaje secreto AES';
      const encrypted = CryptoUtils.encryptWithAES(testText, aesKey, aesIV);
      const decrypted = CryptoUtils.decryptWithAES(encrypted, aesKey, aesIV);
      console.log(`   Texto original: "${testText}"`);
      console.log(`   Texto encriptado: ${encrypted.substring(0, 50)}...`);
      console.log(`   Texto desencriptado: "${decrypted}"`);
      console.log(`   Encriptación/Desencriptación: ${testText === decrypted ? '✅' : '❌'}`);
      
      // Test SHA256 HMAC
      console.log('\n5️⃣ Probando SHA256 HMAC...');
      const secretKey = 'clave-secreta-test';
      const testMessage = 'Mensaje para firmar';
      const hmacSignature = CryptoUtils.signWithSHA256(testMessage, secretKey);
      const hmacValid = CryptoUtils.verifySHA256Signature(testMessage, hmacSignature, secretKey);
      console.log(`   Firma HMAC-SHA256: ${hmacSignature.substring(0, 50)}...`);
      console.log(`   Verificación HMAC: ${hmacValid ? '✅' : '❌'}`);
      
      console.log('\n🎉 ¡Todas las pruebas completadas exitosamente!');
      
    } catch (error) {
      console.error(`❌ Error en las pruebas: ${error.message}`);
      process.exit(1);
    }
  }
}

// Ejecutar CLI
const cli = new CryptoCLI();
cli.execute();
