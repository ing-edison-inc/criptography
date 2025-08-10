#!/usr/bin/env node

import { CryptoUtils } from './crypto-utils.js';
import fs from 'fs';

/**
 * Archivo de pruebas independiente para todas las funciones criptográficas
 */
class CryptoTestSuite {
  constructor() {
    this.testResults = [];
    this.totalTests = 0;
    this.passedTests = 0;
  }

  /**
   * Ejecuta una prueba y registra el resultado
   */
  runTest(testName, testFunction) {
    this.totalTests++;
    try {
      const result = testFunction();
      this.testResults.push({ name: testName, passed: true, error: null });
      this.passedTests++;
      console.log(`✅ ${testName}`);
      return result;
    } catch (error) {
      this.testResults.push({ name: testName, passed: false, error: error.message });
      console.log(`❌ ${testName}: ${error.message}`);
      return null;
    }
  }

  /**
   * Ejecuta prueba asíncrona
   */
  async runAsyncTest(testName, testFunction) {
    this.totalTests++;
    try {
      const result = await testFunction();
      this.testResults.push({ name: testName, passed: true, error: null });
      this.passedTests++;
      console.log(`✅ ${testName}`);
      return result;
    } catch (error) {
      this.testResults.push({ name: testName, passed: false, error: error.message });
      console.log(`❌ ${testName}: ${error.message}`);
      return null;
    }
  }

  /**
   * Prueba funciones SHA256
   */
  async testSHA256() {
    console.log('\n🔐 PRUEBAS SHA256');
    console.log('='.repeat(50));

    // Test hash de string
    this.runTest('SHA256 de string', () => {
      const hash = CryptoUtils.generateSHA256('test');
      if (typeof hash !== 'string' || hash.length !== 64) {
        throw new Error('Hash SHA256 inválido');
      }
      return hash;
    });

    // Test hash de archivo
    const testFile = 'test_file.txt';
    fs.writeFileSync(testFile, 'Contenido de prueba para hash SHA256');
    
    await this.runAsyncTest('SHA256 de archivo', async () => {
      const hash = await CryptoUtils.generateSHA256FromFile(testFile);
      if (typeof hash !== 'string' || hash.length !== 64) {
        throw new Error('Hash SHA256 de archivo inválido');
      }
      return hash;
    });

    // Limpiar archivo de prueba
    fs.unlinkSync(testFile);
  }

  /**
   * Prueba funciones Keccak256
   */
  testKeccak256() {
    console.log('\n🔐 PRUEBAS KECCAK256');
    console.log('='.repeat(50));

    this.runTest('Keccak256 de string', () => {
      const hash = CryptoUtils.generateKeccak256('test');
      if (typeof hash !== 'string' || hash.length !== 64) {
        throw new Error('Hash Keccak256 inválido');
      }
      return hash;
    });

    this.runTest('Keccak256 de string largo', () => {
      const longText = 'Este es un texto muy largo para probar el algoritmo Keccak256 con diferentes longitudes de entrada';
      const hash = CryptoUtils.generateKeccak256(longText);
      if (typeof hash !== 'string' || hash.length !== 64) {
        throw new Error('Hash Keccak256 de texto largo inválido');
      }
      return hash;
    });
  }

  /**
   * Prueba funciones RSA
   */
  testRSA() {
    console.log('\n🔑 PRUEBAS RSA');
    console.log('='.repeat(50));

    // Test generación de claves
    const keys = this.runTest('Generación de claves RSA 2048', () => {
      const keyPair = CryptoUtils.generateRSAKeyPair(2048);
      if (!keyPair.publicKey || !keyPair.privateKey) {
        throw new Error('Par de claves RSA incompleto');
      }
      if (!keyPair.publicKey.includes('-----BEGIN PUBLIC KEY-----')) {
        throw new Error('Formato de clave pública inválido');
      }
      if (!keyPair.privateKey.includes('-----BEGIN PRIVATE KEY-----')) {
        throw new Error('Formato de clave privada inválido');
      }
      return keyPair;
    });

    if (keys) {
      // Test firma y verificación
      this.runTest('Firma RSA', () => {
        const testData = 'Mensaje de prueba para firma RSA';
        const signature = CryptoUtils.signWithRSA(testData, keys.privateKey);
        if (typeof signature !== 'string' || signature.length === 0) {
          throw new Error('Firma RSA inválida');
        }
        return signature;
      });

      this.runTest('Verificación de firma RSA válida', () => {
        const testData = 'Mensaje de prueba para firma RSA';
        const signature = CryptoUtils.signWithRSA(testData, keys.privateKey);
        const isValid = CryptoUtils.verifyRSASignature(testData, signature, keys.publicKey);
        if (!isValid) {
          throw new Error('Verificación de firma RSA falló');
        }
        return isValid;
      });

      this.runTest('Verificación de firma RSA inválida', () => {
        const testData = 'Mensaje de prueba para firma RSA';
        const wrongData = 'Mensaje incorrecto';
        const signature = CryptoUtils.signWithRSA(testData, keys.privateKey);
        const isValid = CryptoUtils.verifyRSASignature(wrongData, signature, keys.publicKey);
        if (isValid) {
          throw new Error('Verificación de firma RSA debería haber fallado');
        }
        return !isValid;
      });
    }

    // Test generación de claves de diferentes tamaños
    this.runTest('Generación de claves RSA 4096', () => {
      const keyPair = CryptoUtils.generateRSAKeyPair(4096);
      if (!keyPair.publicKey || !keyPair.privateKey) {
        throw new Error('Par de claves RSA 4096 incompleto');
      }
      return keyPair;
    });
  }

  /**
   * Prueba funciones AES
   */
  testAES() {
    console.log('\n🔒 PRUEBAS AES');
    console.log('='.repeat(50));

    // Test generación de claves
    const aesKey = this.runTest('Generación de clave AES 256', () => {
      const key = CryptoUtils.generateAESKey(256);
      if (typeof key !== 'string' || key.length === 0) {
        throw new Error('Clave AES inválida');
      }
      return key;
    });

    const aesIV = this.runTest('Generación de IV AES', () => {
      const iv = CryptoUtils.generateAESIV();
      if (typeof iv !== 'string' || iv.length === 0) {
        throw new Error('IV AES inválido');
      }
      return iv;
    });

    if (aesKey && aesIV) {
      // Test encriptación y desencriptación
      this.runTest('Encriptación AES', () => {
        const testText = 'Mensaje secreto para encriptar con AES';
        const encrypted = CryptoUtils.encryptWithAES(testText, aesKey, aesIV);
        if (typeof encrypted !== 'string' || encrypted.length === 0) {
          throw new Error('Encriptación AES falló');
        }
        return encrypted;
      });

      this.runTest('Desencriptación AES', () => {
        const testText = 'Mensaje secreto para encriptar con AES';
        const encrypted = CryptoUtils.encryptWithAES(testText, aesKey, aesIV);
        const decrypted = CryptoUtils.decryptWithAES(encrypted, aesKey, aesIV);
        if (decrypted !== testText) {
          throw new Error('Desencriptación AES falló');
        }
        return decrypted;
      });

      this.runTest('Encriptación/Desencriptación AES con texto largo', () => {
        const longText = 'Este es un texto muy largo que contiene múltiples líneas y caracteres especiales: áéíóúñ, 1234567890, !@#$%^&*()_+-=[]{}|;:,.<>?';
        const encrypted = CryptoUtils.encryptWithAES(longText, aesKey, aesIV);
        const decrypted = CryptoUtils.decryptWithAES(encrypted, aesKey, aesIV);
        if (decrypted !== longText) {
          throw new Error('Encriptación/Desencriptación AES de texto largo falló');
        }
        return decrypted;
      });
    }

    // Test diferentes tamaños de clave
    this.runTest('Generación de clave AES 128', () => {
      const key = CryptoUtils.generateAESKey(128);
      if (typeof key !== 'string' || key.length === 0) {
        throw new Error('Clave AES 128 inválida');
      }
      return key;
    });

    this.runTest('Generación de clave AES 192', () => {
      const key = CryptoUtils.generateAESKey(192);
      if (typeof key !== 'string' || key.length === 0) {
        throw new Error('Clave AES 192 inválida');
      }
      return key;
    });
  }

  /**
   * Prueba funciones de firma SHA256
   */
  testSHA256Signatures() {
    console.log('\n✍️ PRUEBAS FIRMAS SHA256');
    console.log('='.repeat(50));

    const secretKey = 'clave-secreta-para-pruebas';
    const testMessage = 'Mensaje para firmar con SHA256 HMAC';

    this.runTest('Firma SHA256 HMAC', () => {
      const signature = CryptoUtils.signWithSHA256(testMessage, secretKey);
      if (typeof signature !== 'string' || signature.length === 0) {
        throw new Error('Firma SHA256 HMAC inválida');
      }
      return signature;
    });

    this.runTest('Verificación de firma SHA256 válida', () => {
      const signature = CryptoUtils.signWithSHA256(testMessage, secretKey);
      const isValid = CryptoUtils.verifySHA256Signature(testMessage, signature, secretKey);
      if (!isValid) {
        throw new Error('Verificación de firma SHA256 falló');
      }
      return isValid;
    });

    this.runTest('Verificación de firma SHA256 inválida', () => {
      const signature = CryptoUtils.signWithSHA256(testMessage, secretKey);
      const wrongMessage = 'Mensaje incorrecto';
      const isValid = CryptoUtils.verifySHA256Signature(wrongMessage, signature, secretKey);
      if (isValid) {
        throw new Error('Verificación de firma SHA256 debería haber fallado');
      }
      return !isValid;
    });

    this.runTest('Verificación de firma SHA256 con clave incorrecta', () => {
      const signature = CryptoUtils.signWithSHA256(testMessage, secretKey);
      const wrongKey = 'clave-incorrecta';
      const isValid = CryptoUtils.verifySHA256Signature(testMessage, signature, wrongKey);
      if (isValid) {
        throw new Error('Verificación de firma SHA256 debería haber fallado con clave incorrecta');
      }
      return !isValid;
    });
  }

  /**
   * Prueba casos de error
   */
  testErrorCases() {
    console.log('\n⚠️ PRUEBAS DE CASOS DE ERROR');
    console.log('='.repeat(50));

    this.runTest('Error en SHA256 de archivo inexistente', async () => {
      try {
        await CryptoUtils.generateSHA256FromFile('archivo_inexistente.txt');
        throw new Error('Debería haber fallado');
      } catch (error) {
        if (error.message.includes('Error al generar hash SHA256 del archivo')) {
          return true;
        }
        throw new Error('Error inesperado: ' + error.message);
      }
    });

    this.runTest('Error en encriptación AES con clave inválida', () => {
      try {
        CryptoUtils.encryptWithAES('test', 'clave-invalida', 'iv-invalido');
        throw new Error('Debería haber fallado');
      } catch (error) {
        if (error.message.includes('Error al encriptar con AES')) {
          return true;
        }
        throw new Error('Error inesperado: ' + error.message);
      }
    });

    this.runTest('Error en desencriptación AES con datos corruptos', () => {
      try {
        CryptoUtils.decryptWithAES('datos-corruptos', 'clave-valida', 'iv-valido');
        throw new Error('Debería haber fallado');
      } catch (error) {
        if (error.message.includes('Error al desencriptar con AES')) {
          return true;
        }
        throw new Error('Error inesperado: ' + error.message);
      }
    });
  }

  /**
   * Ejecuta todas las pruebas
   */
  async runAllTests() {
    console.log('🧪 SUITE DE PRUEBAS CRIPTOGRÁFICAS');
    console.log('='.repeat(60));
    console.log('Iniciando pruebas...\n');

    const startTime = Date.now();

    await this.testSHA256();
    this.testKeccak256();
    this.testRSA();
    this.testAES();
    this.testSHA256Signatures();
    this.testErrorCases();

    const endTime = Date.now();
    const duration = endTime - startTime;

    this.printResults(duration);
  }

  /**
   * Imprime los resultados de las pruebas
   */
  printResults(duration) {
    console.log('\n' + '='.repeat(60));
    console.log('📊 RESULTADOS DE LAS PRUEBAS');
    console.log('='.repeat(60));
    
    console.log(`\n✅ Pruebas exitosas: ${this.passedTests}`);
    console.log(`❌ Pruebas fallidas: ${this.totalTests - this.passedTests}`);
    console.log(`📈 Total de pruebas: ${this.totalTests}`);
    console.log(`⏱️  Tiempo total: ${duration}ms`);
    
    const successRate = ((this.passedTests / this.totalTests) * 100).toFixed(2);
    console.log(`📊 Tasa de éxito: ${successRate}%`);

    if (this.passedTests === this.totalTests) {
      console.log('\n🎉 ¡Todas las pruebas han pasado exitosamente!');
    } else {
      console.log('\n⚠️  Algunas pruebas han fallado:');
      this.testResults
        .filter(test => !test.passed)
        .forEach(test => {
          console.log(`   ❌ ${test.name}: ${test.error}`);
        });
    }

    console.log('\n' + '='.repeat(60));
  }
}

// Ejecutar pruebas si es el archivo principal
if (import.meta.url === `file://${process.argv[1]}`) {
  const testSuite = new CryptoTestSuite();
  testSuite.runAllTests().catch(error => {
    console.error('❌ Error fatal en las pruebas:', error);
    process.exit(1);
  });
}
