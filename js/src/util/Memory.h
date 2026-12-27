/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#ifndef util_Memory_h
#define util_Memory_h

#include "mozilla/Assertions.h"
#include "mozilla/Attributes.h"

#include <stddef.h>
#include <stdint.h>
#include <string.h>
#include <type_traits>

static MOZ_ALWAYS_INLINE void* js_memcpy(void* dst_, const void* src_,
                                         size_t len) {
  char* dst = (char*)dst_;
  const char* src = (const char*)src_;
  MOZ_ASSERT_IF(dst >= src, (size_t)(dst - src) >= len);
  MOZ_ASSERT_IF(src >= dst, (size_t)(src - dst) >= len);

  return memcpy(dst, src, len);
}

// Clang compiles memcpy and memset calls to the bulk memory instructions if it
// doesn't know the length. Some WebAssembly engines implement those as calls
// into the host, which is slow for a GC cell. The functions below use a loop for
// small lengths instead. The empty asm statement prevents clang from turning
// the loop into a bulk memory instruction again.
static constexpr size_t MaxSmallMemoryLength = 256;

// Like |js_memcpy|, for pointers aligned to 8 bytes and typically small lengths.
static MOZ_ALWAYS_INLINE void* js_memcpy_small(void* dst, const void* src,
                                               size_t len) {
#ifdef __wasm__
  MOZ_ASSERT((uintptr_t(dst) | uintptr_t(src)) % sizeof(uint64_t) == 0);
  if (len <= MaxSmallMemoryLength && len % sizeof(uint64_t) == 0) {
    for (size_t i = 0; i < len; i += sizeof(uint64_t)) {
      memcpy(static_cast<char*>(dst) + i, static_cast<const char*>(src) + i,
             sizeof(uint64_t));
      asm volatile("" ::: "memory");
    }
    return dst;
  }
#endif
  return js_memcpy(dst, src, len);
}

// Like memset, for typically small lengths.
static MOZ_ALWAYS_INLINE void* js_memset_small(void* ptr, uint8_t value,
                                               size_t len) {
#ifdef __wasm__
  if (len <= MaxSmallMemoryLength && len % sizeof(uint64_t) == 0) {
    uint64_t word = value * 0x0101010101010101ULL;
    for (size_t i = 0; i < len; i += sizeof(uint64_t)) {
      memcpy(static_cast<char*>(ptr) + i, &word, sizeof(uint64_t));
      asm volatile("" ::: "memory");
    }
    return ptr;
  }
#endif
  return memset(ptr, value, len);
}

namespace js {

template <typename T, typename U>
static constexpr U ComputeByteAlignment(T bytes, U alignment) {
  static_assert(std::is_unsigned_v<U>, "alignment amount must be unsigned");

  return (alignment - (bytes % alignment)) % alignment;
}

template <typename T, typename U>
static constexpr T AlignBytes(T bytes, U alignment) {
  static_assert(std::is_unsigned_v<U>, "alignment amount must be unsigned");

  return bytes + ComputeByteAlignment(bytes, alignment);
}

} /* namespace js */

#endif /* util_Memory_h */
