# Hardware Protection

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## **Defensive Hardware Security**

### **Hardware Security Testing**

**JTAG/SWD Protection:**
```c
// Disable debug interfaces in production
// In firmware:
void disable_debug(void) {
    // ARM Cortex-M
    CoreDebug->DHCSR &= ~CoreDebug_DHCSR_C_DEBUGEN_Msk;
    
    // Fuse settings (one-time programmable)
    // Set security bits in flash configuration
}
```

**Secure Boot Implementation:**
```python
# Example secure boot verification
def verify_firmware(firmware, signature, public_key):
    # 1. Verify signature
    if not verify_signature(firmware, signature, public_key):
        return False
    
    # 2. Check version
    if firmware.version < MIN_VERSION:
        return False
    
    # 3. Verify checksum
    if crc32(firmware.data) != firmware.checksum:
        return False
    
    return True
```

### **Hardware Security Modules**

**TPM Integration:**
```bash
# Check TPM status
tpm2_getcap properties-fixed

# Create and use keys
tpm2_createprimary -C o -g sha256 -G rsa -c primary.ctx
tpm2_create -C primary.ctx -g sha256 -G rsa -u key.pub -r key.priv
tpm2_load -C primary.ctx -u key.pub -r key.priv -c key.ctx
```

### **Physical Security Measures**

**Tamper Detection:**
```c
// Example tamper switch monitoring
void check_tamper(void) {
    if (read_tamper_switch()) {
        // Erase sensitive data
        erase_flash();
        // Lock device
        set_lock_bits();
        // Optional: Trigger alarm
    }
}
```

**Secure Element Integration:**
```python
# Using ATECC608A secure element
import atecc

# Initialize
atecc.init()

# Generate key pair
private_key = atecc.generate_private_key()
public_key = atecc.get_public_key()

# Sign data
signature = atecc.sign(data, private_key)

# Verify signature
is_valid = atecc.verify(data, signature, public_key)
```

---
