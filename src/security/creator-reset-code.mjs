import {createHash,randomBytes} from 'node:crypto';

// Keep the plaintext code in memory until it is delivered to the verified owner.
export function newCreatorRecoveryCode(){
 const code=randomBytes(32).toString('base64url');
 return {code,digest:createHash('sha256').update(code).digest('hex')};
}
