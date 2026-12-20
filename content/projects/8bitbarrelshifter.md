---
title: "8-bit Barrel Shifter"
description: "A transistor-level 8-bit logical left barrel shifter with shifts from 0 to 7 bits."
weight: 20
group: "digital-vlsi"
cover:
  image: "/images/barrel-shifter/barrel-shifter-layout.png"
---

<br>

## Project Overview

This project is an 8-bit logical left barrel shifter. It shifts an input by 0 to 7 bits using three control bits. The design is part of a larger effort to build an entire CPU core.

<br>

## Circuit Design

The shifter uses 24 two-to-one multiplexers arranged in three stages. The stages shift by 4, 2, and 1 bit, so their combinations cover every shift amount from 0 to 7.

![Schematic of the three-stage 8-bit barrel shifter.](/images/barrel-shifter/architecture-schematic.png)

Each mux uses two complementary pass transistors and an inverter to generate the complementary select signal. The transistor-level mux schematic is shown below.

![Transistor-level schematic of the pass-transistor mux.](/images/barrel-shifter/mux-schematic.png)

The complete physical layout is shown here.

![Physical layout of the complete 8-bit barrel shifter.](/images/barrel-shifter/barrel-shifter-layout.png)

<br>

## Verification and Critical Path Timing

I tested the shifter with an input of `00000011` and checked that the output followed changes to the shift controls. I also used a one-hot input to verify each shift amount from 0 to 7.

![Simulation waveforms showing the one-hot input moving through the output bits.](/images/barrel-shifter/one-hot-shift-waveforms.png)

The critical path runs from select bit `s<2>` to output bit `Y<7>`. With input `00001000` and a shift-by-4 selection, the measured delay was **46.2 ps**.

![Simulation waveform measuring the 46.2 ps delay from s<2> to Y<7>.](/images/barrel-shifter/critical-path-waveform.png)

<br>

## Conclusion & Final Notes

This project helped me design and verify a transistor-level barrel shifter. Its three mux stages provide all eight shift amounts with a measured critical-path delay of 46.2 ps.

📄 [Read the full project report (PDF)](/papers/PS7_VLSI.pdf)
