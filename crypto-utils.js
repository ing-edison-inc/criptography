import crypto from 'crypto';
import fs from 'fs';

/**
 * Utilidades criptográficas para SHA256, Keccak256, AES y RSA
 */
export class CryptoUtils {
  
  /**
   * Genera hash SHA256 de un archivo
   * @param {string} filePath - Ruta del archivo
   * @returns {string} Hash SHA256 en hexadecimal
   */
  static async generateSHA256FromFile(filePath) {
    try {
      const fileBuffer = fs.readFileSync(filePath);
      const hash = crypto.createHash('sha256');
      hash.update(fileBuffer);
      return hash.digest('hex');
    } catch (error) {
      throw new Error(`Error al generar hash SHA256 del archivo: ${error.message}`);
    }
  }

  /**
   * Genera hash SHA256 de un string
   * @param {string} data - Datos a hashear
   * @returns {string} Hash SHA256 en hexadecimal
   */
  static generateSHA256(data) {
    const hash = crypto.createHash('sha256');
    hash.update(data);
    return hash.digest('hex');
  }

  /**
   * Genera hash Keccak256 (SHA3-256)
   * @param {string} data - Datos a hashear
   * @returns {string} Hash Keccak256 en hexadecimal
   */
  static generateKeccak256(data) {
    const hash = crypto.createHash('sha3-256');
    hash.update(data);
    return hash.digest('hex');
  }

  /**
   * Genera par de claves RSA
   * @param {number} keySize - Tamaño de la clave (2048, 4096)
   * @returns {Object} Objeto con clave pública y privada
   */
  static generateRSAKeyPair(keySize = 2048) {
    try {
      const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: keySize,
        publicKeyEncoding: {
          type: 'spki',
          format: 'pem'
        },
        privateKeyEncoding: {
          type: 'pkcs8',
          format: 'pem'
        }
      });
      
      return { publicKey, privateKey };
    } catch (error) {
      throw new Error(`Error al generar claves RSA: ${error.message}`);
    }
  }

  /**
   * Firma datos con clave privada RSA
   * @param {string} data - Datos a firmar
   * @param {string} privateKey - Clave privada RSA en formato PEM
   * @returns {string} Firma en base64
   */
  static signWithRSA(data, privateKey) {
    try {
      const sign = crypto.createSign('SHA256');
      sign.update(data);
      return sign.sign(privateKey, 'base64');
    } catch (error) {
      throw new Error(`Error al firmar con RSA: ${error.message}`);
    }
  }

  /**
   * Verifica firma RSA
   * @param {string} data - Datos originales
   * @param {string} signature - Firma en base64
   * @param {string} publicKey - Clave pública RSA en formato PEM
   * @returns {boolean} True si la firma es válida
   */
  static verifyRSASignature(data, signature, publicKey) {
    try {
      const verify = crypto.createVerify('SHA256');
      verify.update(data);
      return verify.verify(publicKey, signature, 'base64');
    } catch (error) {
      throw new Error(`Error al verificar firma RSA: ${error.message}`);
    }
  }

  /**
   * Genera clave AES
   * @param {number} keySize - Tamaño de la clave (128, 192, 256 bits)
   * @returns {string} Clave AES en base64
   */
  static generateAESKey(keySize = 256) {
    try {
      const key = crypto.randomBytes(keySize / 8);
      return key.toString('base64');
    } catch (error) {
      throw new Error(`Error al generar clave AES: ${error.message}`);
    }
  }

  /**
   * Genera IV (Vector de Inicialización) para AES
   * @returns {string} IV en base64
   */
  static generateAESIV() {
    try {
      const iv = crypto.randomBytes(16);
      return iv.toString('base64');
    } catch (error) {
      throw new Error(`Error al generar IV AES: ${error.message}`);
    }
  }

  /**
   * Encripta datos con AES
   * @param {string} data - Datos a encriptar
   * @param {string} key - Clave AES en base64
   * @param {string} iv - IV en base64
   * @returns {string} Datos encriptados en base64
   */
  static encryptWithAES(data, key, iv) {
    try {
      const cipher = crypto.createCipher('aes-256-cbc', Buffer.from(key, 'base64'));
      cipher.setAutoPadding(true);
      
      let encrypted = cipher.update(data, 'utf8', 'base64');
      encrypted += cipher.final('base64');
      
      return encrypted;
    } catch (error) {
      throw new Error(`Error al encriptar con AES: ${error.message}`);
    }
  }

  /**
   * Desencripta datos con AES
   * @param {string} encryptedData - Datos encriptados en base64
   * @param {string} key - Clave AES en base64
   * @param {string} iv - IV en base64
   * @returns {string} Datos desencriptados
   */
  static decryptWithAES(encryptedData, key, iv) {
    try {
      const decipher = crypto.createDecipher('aes-256-cbc', Buffer.from(key, 'base64'));
      decipher.setAutoPadding(true);
      
      let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      throw new Error(`Error al desencriptar con AES: ${error.message}`);
    }
  }

  /**
   * Firma datos con SHA256
   * @param {string} data - Datos a firmar
   * @param {string} secretKey - Clave secreta para la firma
   * @returns {string} Firma HMAC-SHA256 en base64
   */
  static signWithSHA256(data, secretKey) {
    try {
      const hmac = crypto.createHmac('sha256', secretKey);
      hmac.update(data);
      return hmac.digest('base64');
    } catch (error) {
      throw new Error(`Error al firmar con SHA256: ${error.message}`);
    }
  }

  /**
   * Verifica firma SHA256
   * @param {string} data - Datos originales
   * @param {string} signature - Firma en base64
   * @param {string} secretKey - Clave secreta
   * @returns {boolean} True si la firma es válida
   */
  static verifySHA256Signature(data, signature, secretKey) {
    try {
      const expectedSignature = this.signWithSHA256(data, secretKey);
      return crypto.timingSafeEqual(
        Buffer.from(signature, 'base64'),
        Buffer.from(expectedSignature, 'base64')
      );
    } catch (error) {
      throw new Error(`Error al verificar firma SHA256: ${error.message}`);
    }
  }
}
