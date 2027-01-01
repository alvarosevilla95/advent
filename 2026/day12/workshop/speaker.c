// One producer owns the queue. AudioToolbox returns each buffer to it
// asynchronously. The callback never enters Blood or waits for a frame.
#include <stddef.h>
#ifdef __APPLE__
#include <AudioToolbox/AudioToolbox.h>
#include <dispatch/dispatch.h>
#include <string.h>

enum { slots = 3 };
static _Thread_local AudioQueueRef queue;
static _Thread_local AudioQueueBufferRef buffers[slots];
static _Thread_local dispatch_semaphore_t ready[slots];
static _Thread_local unsigned next;

static void returned(void *ctx, AudioQueueRef q, AudioQueueBufferRef b) {
    (void)ctx;
    (void)q;
    dispatch_semaphore_signal((dispatch_semaphore_t)b->mUserData);
}

void workshop_close(void) {
    if (queue) AudioQueueDispose(queue, true);
    queue = NULL;
    for (unsigned i = 0; i < slots; ++i) {
        if (ready[i]) dispatch_release(ready[i]);
        ready[i] = NULL;
    }
}

int workshop_open(unsigned frames, unsigned silent) {
    AudioStreamBasicDescription format = {
        .mSampleRate = 48000, .mFormatID = kAudioFormatLinearPCM,
        .mFormatFlags = kAudioFormatFlagsNativeFloatPacked,
        .mBytesPerPacket = 8, .mFramesPerPacket = 1, .mBytesPerFrame = 8,
        .mChannelsPerFrame = 2, .mBitsPerChannel = 32
    };
    if (queue || frames > 65536) return 0;
    if (AudioQueueNewOutput(&format, returned, NULL, NULL, NULL, 0, &queue)) return 0;
    // The output check exercises live synthesis without changing system volume.
    if (silent && AudioQueueSetParameter(queue, kAudioQueueParam_Volume, 0)) {
        workshop_close();
        return 0;
    }
    next = 0;
    for (unsigned i = 0; i < slots; ++i) {
        ready[i] = dispatch_semaphore_create(0);
        if (!ready[i] || AudioQueueAllocateBuffer(queue, frames * 8, &buffers[i])) {
            workshop_close();
            return 0;
        }
        buffers[i]->mUserData = ready[i];
    }
    return 1;
}

int workshop_write(const float *samples, size_t count) {
    unsigned i = next % slots;
    if (!queue) return 0;
    AudioQueueBufferRef b = buffers[i];
    if (count != b->mAudioDataBytesCapacity / sizeof(float)) return 0;
    // Prime all three slots. After that the producer sleeps until this
    // specific buffer comes back. Bound the wait in case the device dies.
    if (next >= slots && dispatch_semaphore_wait(ready[i],
            dispatch_time(DISPATCH_TIME_NOW, 500 * NSEC_PER_MSEC))) return 0;
    memcpy(b->mAudioData, samples, count * sizeof(float));
    b->mAudioDataByteSize = count * sizeof(float);
    if (AudioQueueEnqueueBuffer(queue, b, 0, NULL)) return 0;
    if (++next == slots && AudioQueueStart(queue, NULL)) return 0;
    if (next == 2 * slots) next = slots;
    return 1;
}
#else
int workshop_open(unsigned frames, unsigned silent) { return 0; }
int workshop_write(const float *samples, size_t count) { return 0; }
void workshop_close(void) {}
#endif
