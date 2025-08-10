import { CryptoUtils } from './crypto-utils.js';

console.log('🔍 Iniciando debug...');

try {
  // Test básico SHA256
  const hash = CryptoUtils.generateSHA256('test');
  console.log('✅ SHA256 de "test":', hash);
  
  // Test básico Keccak256
  const keccak = CryptoUtils.generateKeccak256('test');
  console.log('✅ Keccak256 de "test":', keccak);
  
  console.log('🎉 Debug completado exitosamente');
} catch (error) {
  console.error('❌ Error en debug:', error);
}
