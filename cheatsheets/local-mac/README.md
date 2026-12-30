````



# Locally Administered MAC Addresses: Algorithm & Implementation

## Understanding MAC Addresses

A MAC (Media Access Control) address is a **48-bit (6-byte)** hardware identifier, typically written as:

```
XX:XX:XX:XX:XX:XX
```

The **second least-significant bit** of the **first octet** determines if the address is:
- `0` → **Universally Administered** (burned-in by manufacturer)
- `1` → **Locally Administered** (set by an administrator/software)

### Bit Layout of the First Octet

```
Bit:    7   6   5   4   3   2   1   0
        |   |   |   |   |   |   |   |
        |   |   |   |   |   |   |   └── Unicast (0) / Multicast (1)
        |   |   |   |   |   |   └────── Universal (0) / Local (1)  ← THIS BIT
        └───┴───┴───┴───┴───┴────────── OUI bits
```

---

## The Exact Algorithm

### Step-by-step: Generating a Locally Administered MAC Address

```
1. START

2. Generate 6 random bytes (48 bits)
       byte[0], byte[1], byte[2], byte[3], byte[4], byte[5]

3. Set the "Locally Administered" bit (bit 1 of byte[0]):
       byte[0] = byte[0] OR 0x02
       ┌─────────────────────────────────┐
       │  Original:  xxxx_xx0x           │
       │  Mask:      0000_0010  (0x02)   │
       │  Result:    xxxx_xx1x           │
       │  (bit 1 is now guaranteed = 1)  │
       └─────────────────────────────────┘

4. Clear the "Multicast" bit (bit 0 of byte[0]):
       byte[0] = byte[0] AND 0xFE
       ┌─────────────────────────────────┐
       │  Original:  xxxx_xx1x           │
       │  Mask:      1111_1110  (0xFE)   │
       │  Result:    xxxx_xx10           │
       │  (bit 0 is now guaranteed = 0)  │
       └────────────���────────────────────┘

5. The 6 bytes now form a valid locally administered unicast MAC.

6. Format as "XX:XX:XX:XX:XX:XX"

7. END
```

### Why Each Step Matters

| Step | Operation | Purpose |
|------|-----------|---------|
| OR with `0x02` | Set bit 1 to `1` | Marks address as **locally administered** |
| AND with `0xFE` | Clear bit 0 to `0` | Ensures address is **unicast** (not multicast) |

### Visual Example

```
Random byte[0] = 0xA7 = 1010 0111
                                ^^
                                |└─ bit 0 (multicast) = 1  ← WRONG, must be 0
                                └── bit 1 (local)     = 1  ← OK

Step 3: OR 0x02   →  1010 0111 | 0000 0010 = 1010 0111  (no change, already set)
Step 4: AND 0xFE  →  1010 0111 & 1111 1110 = 1010 0110 = 0xA6
                                        ^
                                        └── bit 0 cleared!
Result: 0xA6:XX:XX:XX:XX:XX  ✓ Locally Administered Unicast
```

---

## Complete C Implementation (Line-by-Line Explained)

```c name=locally_administered_mac.c
/* ============================================================
 * Locally Administered MAC Address Generator
 * Demonstrates MAC spoofing address generation algorithm
 * ============================================================ */

#include <stdio.h>      /* Line 7:  For printf() - formatted output           */
#include <stdlib.h>     /* Line 8:  For rand(), srand() - random numbers      */
#include <time.h>       /* Line 9:  For time() - seed the random generator    */
#include <stdint.h>     /* Line 10: For uint8_t - guaranteed 8-bit type       */

/* -----------------------------------------------------------------
 * CONSTANT DEFINITIONS
 * ----------------------------------------------------------------- */
#define MAC_LEN 6       /* Line 15: MAC address is always 6 bytes (48 bits)   */
#define LOCAL_BIT 0x02  /* Line 16: Mask = 0000_0010; bit 1 = "locally admin" */
#define MCAST_BIT 0x01  /* Line 17: Mask = 0000_0001; bit 0 = "multicast"     */

/* =================================================================
 * Function: generate_local_mac
 * Purpose:  Fill a 6-byte array with a valid locally administered
 *           unicast MAC address.
 *
 * Parameters:
 *   mac - pointer to a uint8_t array of at least MAC_LEN bytes
 * ================================================================= */
void generate_local_mac(uint8_t *mac)
{
    int i;  /* Line 28: Loop counter variable */

    /* ----------------------------------------------------------
     * STEP 1: Generate 6 random bytes
     * ----------------------------------------------------------
     * rand() returns an int (at least 16 bits). We mask with
     * 0xFF to keep only the lowest 8 bits (0-255), fitting
     * exactly into one octet of the MAC address.
     * ---------------------------------------------------------- */
    for (i = 0; i < MAC_LEN; i++)       /* Line 37: Loop over all 6 bytes     */
    {
        mac[i] = (uint8_t)(rand() & 0xFF);  /* Line 39: Random value 0..255   */
    }

    /* ----------------------------------------------------------
     * STEP 2: Set the Locally Administered bit (bit 1 of byte 0)
     * ----------------------------------------------------------
     * Bitwise OR with 0x02 (binary 0000_0010):
     *   - If bit 1 is already 1 → no change
     *   - If bit 1 is 0        → becomes 1
     * All other bits remain untouched.
     *
     * BEFORE:  byte[0] = b7 b6 b5 b4 b3 b2 b1 b0
     * OR MASK:           0  0  0  0  0  0  1  0
     * AFTER:   byte[0] = b7 b6 b5 b4 b3 b2  1 b0
     *                                        ^
     *                              locally administered = YES
     * ---------------------------------------------------------- */
    mac[0] = mac[0] | LOCAL_BIT;    /* Line 55: Force bit 1 = 1               */

    /* ----------------------------------------------------------
     * STEP 3: Clear the Multicast bit (bit 0 of byte 0)
     * ----------------------------------------------------------
     * Bitwise AND with 0xFE (binary 1111_1110):
     *   - Bit 0 is forced to 0 (unicast)
     *   - All other bits pass through unchanged
     *
     * BEFORE:  byte[0] = b7 b6 b5 b4 b3 b2  1  b0
     * AND MASK:          1  1  1  1  1  1  1   0
     * AFTER:   byte[0] = b7 b6 b5 b4 b3 b2  1   0
     *                                        ^   ^
     *                              local=YES   unicast=YES
     *
     * Why clear multicast? A spoofed MAC used for a network
     * interface must be unicast. Multicast MACs are reserved
     * for group traffic (e.g., broadcast ff:ff:ff:ff:ff:ff).
     * ---------------------------------------------------------- */
    mac[0] = mac[0] & ~MCAST_BIT;  /* Line 73: Force bit 0 = 0               */
                                    /*   ~0x01 = 0xFE = 1111_1110             */
}

/* =================================================================
 * Function: print_mac
 * Purpose:  Display a MAC address in standard colon-separated hex
 * ================================================================= */
void print_mac(const uint8_t *mac)
{
    int i;  /* Line 82: Loop counter */

    for (i = 0; i < MAC_LEN; i++)       /* Line 84: Iterate over 6 bytes     */
    {
        /* %02X: print as 2-digit uppercase hex, zero-padded.
         * Example: 0x0A prints as "0A", not just "A"            */
        printf("%02X", mac[i]);          /* Line 88: Print one octet          */

        if (i < MAC_LEN - 1)            /* Line 90: After bytes 0-4...       */
            printf(":");                /* Line 91: ...print colon separator  */
    }
    printf("\n");                        /* Line 93: Newline at end            */
}

/* =================================================================
 * Function: verify_mac
 * Purpose:  Check and display whether the MAC address bits are
 *           correctly set for a locally administered unicast address.
 * ================================================================= */
void verify_mac(const uint8_t *mac)
{
    /* ---- Check bit 1 (Local/Universal) ---- */
    /* mac[0] & 0x02 isolates bit 1:
     *   If result != 0 → bit is 1 → Locally Administered
     *   If result == 0 → bit is 0 → Universally Administered        */
    int is_local   = (mac[0] & LOCAL_BIT) ? 1 : 0;  /* Line 107 */

    /* ---- Check bit 0 (Unicast/Multicast) ---- */
    /* mac[0] & 0x01 isolates bit 0:
     *   If result != 0 → bit is 1 → Multicast
     *   If result == 0 → bit is 0 → Unicast                         */
    int is_mcast   = (mac[0] & MCAST_BIT) ? 1 : 0;  /* Line 112 */

    printf("\n--- Verification ---\n");
    printf("First octet (hex):   0x%02X\n", mac[0]);    /* Line 115 */
    printf("First octet (bin):   ");                     /* Line 116 */

    /* Print binary representation of first octet, MSB first */
    int bit;                                             /* Line 119 */
    for (bit = 7; bit >= 0; bit--)                       /* Line 120 */
    {
        printf("%d", (mac[0] >> bit) & 1);               /* Line 122 */
        /*  Shift byte right by 'bit' positions,
         *  AND with 1 to isolate that single bit.
         *  Example for bit=7: (0xA6 >> 7) & 1
         *           = (1010_0110 >> 7) & 1
         *           = 0000_0001 & 1 = 1                             */
    }
    printf("\n");                                        /* Line 129 */

    printf("Bit 1 (L/U flag):    %d → %s\n",            /* Line 131 */
           is_local,
           is_local ? "Locally Administered ✓" : "Universal ✗");

    printf("Bit 0 (UC/MC flag):  %d → %s\n",            /* Line 135 */
           is_mcast,
           is_mcast ? "Multicast ✗" : "Unicast ✓");
}

/* =================================================================
 * main() - Entry point
 * ================================================================= */
int main(void)
{
    uint8_t mac[MAC_LEN];  /* Line 144: Array to hold 6-byte MAC address      */

    /* ----------------------------------------------------------
     * Seed the random number generator with current time.
     * Without this, rand() produces the same sequence every run.
     * time(NULL) returns seconds since epoch (Jan 1, 1970).
     * ---------------------------------------------------------- */
    srand((unsigned int)time(NULL));   /* Line 151: Seed PRNG                  */

    /* ----------------------------------------------------------
     * Generate and display 5 locally administered MAC addresses
     * ---------------------------------------------------------- */
    int count;
    printf("=== Locally Administered MAC Address Generator ===\n\n");

    for (count = 1; count <= 5; count++)        /* Line 159: Generate 5 MACs  */
    {
        printf("MAC #%d: ", count);              /* Line 161: Label           */
        generate_local_mac(mac);                 /* Line 162: Generate        */
        print_mac(mac);                          /* Line 163: Display         */
    }

    /* Show detailed verification for the last generated MAC */
    verify_mac(mac);                             /* Line 167: Verify bits     */

    return 0;  /* Line 169: Exit successfully */
}
```

---

## Sample Output

```
=== Locally Administered MAC Address Generator ===

MAC #1: 4E:8B:3A:F1:22:D7
MAC #2: B2:14:C9:55:A0:6E
MAC #3: 76:D3:01:8F:EE:4B
MAC #4: 9A:67:F2:C4:38:19
MAC #5: E6:A1:5D:72:BB:90

--- Verification ---
First octet (hex):   0xE6
First octet (bin):   11100110
                           ^^
Bit 1 (L/U flag):    1 → Locally Administered ✓
Bit 0 (UC/MC flag):  0 → Unicast ✓
```

---

## Summary: The Two Critical Operations

```
┌──────────────────────────────────────────────────────────┐
│                   FIRST OCTET (byte[0])                  │
│                                                          │
│   Original random byte:    ????_??XX                     │
│                                   ||                     │
│                                   |└─ bit 0 (UC/MC)     │
│                                   └── bit 1 (L/U)       │
│                                                          │
│   Operation 1:  OR  0x02   →  ????_??1X   (set local)   │
│   Operation 2:  AND 0xFE   →  ????_??10   (clear mcast) │
│                                      ^^                  │
│                              Local=1  Unicast=0          │
│                                                          │
│   Total bits modified: only 2 out of 48                  │
│   Remaining 46 bits: fully random                        │
└──────────────────────────────────────────────────────────┘
```

> **Security Note:** This implementation uses `rand()` for simplicity. For real-world MAC spoofing or security-sensitive applications, use a cryptographically secure random source like `/dev/urandom` on Linux or `CryptGenRandom` on Windows.
````