---
title: "64-Tap FIR Filter Core"
description: "A digital filter that does 6.4 billion multiplications per second: sixteen parallel multiply-accumulate lanes, written in Verilog and synthesized in 130 nm."
weight: 11
group: "digital-vlsi"
cover:
  image: "/images/fir/datapath.png"
---

<br>

## Project Overview

Most of my VLSI projects so far were drawn transistor by transistor. This one goes the other way: I described the hardware in **Verilog**, and let synthesis tools turn it into a real gate-level circuit in a **130 nm** process. The goal was a digital filter fast enough to keep up with **100 million samples per second**, and the interesting part was not the filter itself but how to organize the hardware so it can actually go that fast.

The final core runs at 500 MHz, takes 0.695 mm² of silicon, and its outputs match a perfect floating-point model to within **0.0033 %**, which is exactly the rounding limit of the output format.

<br>

## What Is a FIR Filter?

A FIR (finite impulse response) filter is basically a **weighted moving average**. It keeps the last 64 input samples in memory, multiplies each one by its own weight (called a *coefficient* or *tap*), and adds everything up to produce one output:

$$y[n] = b_0\,x[n] + b_1\,x[n-1] + \dots + b_{63}\,x[n-63]$$

By choosing the 64 coefficients, you decide what the filter does: smooth out noise, keep only low frequencies, remove a specific tone, and so on. These filters are everywhere, in audio, radio receivers, image processing and sensor readout.

![A FIR filter: the last 64 samples, each multiplied by its own coefficient, then summed into one output.](/images/fir/fir-intuition.svg)

The catch is the amount of work. Every output needs 64 multiplications and 64 additions (together called 64 **MACs**, for multiply-accumulate). At 100 million samples per second, that is **6.4 billion MACs per second**.

The numbers are 16-bit fixed-point values. The inputs and coefficients are in a format called Q1.15, which simply means "a number between −1 and +1, stored as an integer with 15 bits after the binary point". The output uses Q7.9: fewer bits after the point but more before it, because adding 64 products can give a result much bigger than 1.

<br>

## The Key Idea: Do the Work in Parallel

A single multiplier doing all 64 MACs would need to run at **6.4 GHz**. That is way beyond what this 130 nm library can do. The fix is the same as in any busy kitchen: hire more cooks.

The core has **16 MAC lanes**, each one a small multiplier plus an adder. Lane 0 handles taps 0 to 3, lane 1 handles taps 4 to 7, and so on up to lane 15. Each lane only has to do **4 MACs per sample**, one per clock cycle. With a 500 MHz core clock (a 2 ns cycle), the 4 MACs take 8 ns, which fits inside the 10 ns between two input samples with one cycle to spare. The 16 partial results are then added together into the final output.

![Schedule of the 16 lanes: each lane handles 4 taps over 4 cycles, then the partial sums go into an adder tree.](/images/fir/lane-schedule.svg)

Why 16 lanes and not 8, or 64? It is a trade-off between speed and size. With 8 lanes (my first plan), each lane would need 8 cycles per sample, so a clock of at least 800 MHz, too fast for this library. With 64 lanes, the clock could be slow but I would pay for 64 multipliers. Sixteen lanes at 500 MHz was the sweet spot.

<br>

## Overall Architecture

Here is how the whole core fits together. It is a lot of boxes, so let me walk through them in the order a sample travels:

![Datapath block diagram of the FIR core. Buses are labeled with their width.](/images/fir/datapath.png)

1. **Input and synchronizer (top left).** A new sample arrives on the slow 100 MHz clock (`clk1`). It is held in a register, then handed over to the fast 500 MHz clock (`clk2`), where everything else lives.
2. **Controller (green).** A small state machine that counts the 4 steps for each sample and tells everyone what to do.
3. **Sample register XREG.** A 64-word shift register holding the last 64 samples. When a new sample comes in, everything shifts by one place, and the oldest sample falls off the end.
4. **Coefficient memory CMEM.** The 64 coefficients, loaded once before the filter starts.
5. **16 MAC lanes.** Each lane reads one sample and one coefficient per cycle, multiplies them and adds the result to its running total.
6. **Adder tree, final adder and output stage (bottom).** The 16 lane totals are added together, rounded to the 16-bit output format and sent out.

<br>

## Important Design Choices

### 1. Splitting the memories into banks

If 16 lanes each need a different coefficient every cycle, the memory needs 16 read ports. A normal memory has one. So instead of one big memory, CMEM is split into **16 small banks of 4 words**, one per lane. Bank *j* holds exactly the 4 coefficients that lane *j* needs. A single 2-bit select signal (`selc`) picks which of the 4 words every bank sends out, so all 16 coefficients come out in one cycle.

The sample register XREG works the same way: lane *j* only ever reads the 4 samples it is responsible for.

There is also a small timing trick here. The new sample is shifted in during step 2, and steps 0 to 2 read the register before the shift while step 3 reads it after. With this ordering, the brand new sample is used by lane 0 in the very last step, without any extra cycle to load it.

### 2. A small, simple controller

The controller is a state machine with only a handful of states: wait in `IDLE` until a new sample is pending, then go through the four steps `S0` to `S3`. In each step it sets the read selects for the two memories, and in `S2` it shifts the sample register. If another sample is already waiting after `S3`, it jumps straight back to `S0`.

![ASM chart of the controller. pend is set when a new sample arrives and cleared in S2.](/images/fir/asm-chart.png)

One detail matters a lot at 500 MHz: all the controller outputs come straight out of flip-flops, computed one cycle in advance. That way they are clean (no glitches) and they leave the controller as early as possible in the cycle.

### 3. Pipelining the MAC lane

A 16-bit multiplier is a big chunk of logic. Doing a whole multiplication in one 2 ns cycle was not possible: my first single-stage version could not reach a fast clock. The fix is **pipelining**, which is like an assembly line. The multiplication is cut into 5 stages separated by registers (the grey bars below). Each stage does a part of the work in one cycle, then passes it on. A single multiplication still takes 5 cycles from start to finish, but a new one can start every cycle.

![MAC lane pipeline. R0 holds the two inputs, R1 to R3 hold the partial product, R4 holds the accumulator.](/images/fir/mac-lane-pipeline.png)

### 4. Never waiting for the carry

This is probably the most important trick in the design. When you add two numbers in binary, each bit may produce a **carry** that has to ripple to the next bit, and the next one, and so on. Waiting for that carry to travel across 38 bits takes time, and it would happen in every lane on every cycle.

**Carry-save** arithmetic avoids this. Instead of resolving the carries right away, each adder keeps the result as **two numbers**: one with the sum bits and one with the carry bits. The real value is just the two added together. Adding a third number to this pair only takes one layer of very simple full adders (called 3:2 compressors), no matter how wide the numbers are, because no carry needs to travel anywhere.

So inside each lane, the multiplier and the accumulator both stay in carry-save form, and the slow "real" addition is postponed to the very end. The 16 lanes give 32 vectors (16 sums and 16 carries). An adder tree of 3:2 compressors squeezes them down to just 2, and only then does a single pipelined 38-bit adder resolve the carries, once per output instead of thousands of times.

A couple of other small details live here. The multiplier uses the **Baugh-Wooley** method, a way to handle negative numbers in a multiplier with a constant correction term instead of extending the sign bits. The accumulator is **38 bits** wide, enough that adding 64 products can never overflow. And to round the result instead of just cutting it, I add half an output LSB (the constant 2²⁰) into the adder tree as a 33rd vector, so rounding costs nothing. If the result is still too big for the output format, it is clamped to the largest or smallest value instead of wrapping around.

### 5. Crossing between two clocks safely

The samples arrive on `clk1` (100 MHz), but the core runs on `clk2` (500 MHz), and the two clocks are not aligned. Passing 16 data bits directly from one clock to the other is dangerous: if a bit changes right when the other clock samples it, the flip-flop can end up in an undecided state (called **metastability**), or some bits could be caught old and others new.

The solution is to send only **one bit** across the boundary. Each time a sample arrives, a toggle flip-flop flips. On the `clk2` side, this single bit goes through two flip-flops in a row (a classic synchronizer, which gives any metastability time to settle), and an edge detector turns each flip into a one-cycle "new sample" pulse. The 16 data bits themselves just sit still in their register for 10 ns, so by the time `clk2` copies them (within 6 ns), they are guaranteed to be stable.

### 6. Fixing fan-out by copying signals

When I tested the memories on their own, their slowest paths were not data paths at all: it was the control signals. A single "shift" signal had to drive **1,024 flip-flops**, and a wire with that many loads is slow. In the full core, each select and enable signal is therefore **registered and duplicated**: 16 copies (one per lane) for the memory selects, and 64 copies (one per word) for the shift controls. Each copy only drives a small number of flip-flops, so it switches quickly.

<br>

## Speed Versus Area

Synthesis tools can always make a circuit faster by using bigger gates and more of them, but you pay for it in area. Sweeping the clock period for a single lane shows this nicely. At 1.6 ns the lane misses timing by 0.02 ns. At 1.8 ns it works, but takes 41,865 µm². At 2.0 ns it shrinks to 27,471 µm². Since there are 16 lanes, that difference adds up very quickly, so I picked 2.0 ns (500 MHz), which is exactly what the 16-lane schedule needs.

![Area of a single MAC lane versus clock period.](/images/fir/lane-area-vs-clock.png)

One last lesson came from simulating the synthesized netlist with real gate delays. At a 2.0 ns synthesis target, many paths had exactly zero slack, and a few flip-flops showed 1 ps setup violations. Synthesizing for a slightly tighter 1.9 ns gave the design some breathing room, at the cost of 8.6 % more area. The final analysis at 2.0 ns shows a worst setup slack of +0.069 ns, so the core could run up to **518 MHz**.

<br>

## Does It Filter Correctly?

To verify the core, my testbench loads 64 random coefficients, streams random samples into it, and compares every output to a "golden" floating-point model computing the same filter with perfect precision. The error is measured as an NRMSE (normalized root-mean-square error).

I ran 10 trials of 10,000 samples each, so 100,000 outputs in total. None were missing, the worst-case error was **0.0033 %** and the average **0.0028 %**. This error comes almost entirely from rounding the output to 9 fractional bits: everything inside the core is exact. I also checked the clamping, with all inputs and coefficients at −1.0, which gives a ramp that saturates correctly at the top of the output range. Finally, the synthesized netlist with real gate delays produced 120 out of 120 correct outputs.

![NRMSE of the 10 trials. The dashed line is the average, 0.00282 %.](/images/fir/nrmse-trials.png)

<br>

## Where Does the Power Go?

The core draws **230 mW** at 500 MHz, which is **2,300 pJ per output sample**. The surprising part is the breakdown: two thirds of the power is spent just on the **clock network**. The design has 9,619 flip-flops (most of them pipeline registers in the lanes), and every single one of them receives a clock edge every 2 ns, whether or not it has useful work to do.

![Power breakdown from PrimeTime: the clock network dominates.](/images/fir/power-breakdown.png)

This is the flip side of the design choices above. Pipelining and carry-save arithmetic made 500 MHz possible, but they doubled the number of bits to store (sum and carry) and added a lot of registers.

<br>

## Summary

| Metric | Value |
|---|---|
| Throughput | 100 MS/s |
| Maximum clock frequency | 0.518 GHz |
| Energy per sample | 2,300 pJ |
| Area | 0.695 mm² |
| Worst-case / average NRMSE | 0.0033 % / 0.0028 % |

<br>

## Conclusion & Final Notes

This project changed how I think about digital design. Going from hand-drawn transistors to Verilog, I expected the hard part to be the code. It was actually the **architecture**: deciding how many lanes, how to feed them, where to put the registers, and how to never wait for a carry. The tools take care of the gates, but they cannot fix a schedule that does not fit.

If I did it again, I would go after the power. Fewer pipeline registers, **clock gating** to switch off the lanes during the spare cycle, or more lanes at a lower clock would all cut down the clock network, which is where most of the energy goes today.

📄 [Read the full project report (PDF)](/papers/FIR_Filter_Core_VassilyLombard.pdf)
