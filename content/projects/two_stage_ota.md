---
title: "Two-Stage OTA: An Oscilloscope Driver Amplifier"
description: "A low-power two-stage CMOS OTA in feedback, designed to buffer on-chip signals so they can be measured with an oscilloscope."
weight: 11
featured: true
group: "analog-mixed-signal"
cover:
  image: "/images/ota/ota-schematic.png"
---

<br>

## Project Overview

Measuring a signal inside a chip sounds simple: plug in an oscilloscope and look. In practice, the circuits on a chip are usually far too weak to drive the oscilloscope directly. A scope input looks like a **1 MΩ resistor in parallel with a 20 pF capacitor**, which is a heavy load for a tiny on-chip node. Connect them directly and the signal gets distorted or slowed down, so what you see on the screen is no longer what is happening on the chip.

The goal of this project was to design the small amplifier that sits in between. It has to:

- **Not disturb the circuit being measured**, so it needs a very high input impedance.
- **Amplify the signal by exactly 2**, with a DC accuracy of 0.1%.
- **Respond quickly and cleanly**: a 10 MHz bandwidth and less than 1% overshoot on small steps.
- **Drive the 20 pF scope load** without becoming unstable.
- **Use as little power as possible.**

All of this in a 0.25 µm CMOS process with ±1.25 V supplies. Each requirement on its own is not too hard. The challenge is that they all pull against each other, and most of the project was about finding the right balance.

<br>

## The Idea: A Two-Stage OTA in Feedback

The core of the design is a **two-stage operational transconductance amplifier (OTA)**. The intuition is to split the job in two:

- The **first stage** is all about gain and precision. An NMOS differential pair (M1, M2) compares the input with the feedback signal, and a PMOS active load (M3, M4) turns that difference into a large voltage swing. Since the input only drives transistor gates, the input impedance is very high.
- The **second stage** is all about muscle. A large PMOS transistor (M5) and an NMOS current sink (M6) provide more gain, and most importantly the current needed to charge and discharge the 20 pF scope load.
- A small **bias circuit** (M7, M8) generates a 10 µA reference current and mirrors it to set the current in every branch.

![Complete transistor-level schematic of the two-stage OTA.](/images/ota/ota-schematic.png)

On its own, the OTA has a huge but imprecise gain that drifts with temperature and process. That is why it is placed in a **non-inverting feedback** configuration. With two equal 50 kΩ resistors, the closed-loop gain becomes 1 + Rf/Rg = 2. The nice thing about feedback is that, as long as the OTA's own gain is large enough, the overall gain depends almost only on the ratio of the two resistors, which is very accurate. I fine-tuned the feedback resistor to 50.1 kΩ to land right on the target.

![The OTA in non-inverting feedback, driving the 1 MΩ and 20 pF oscilloscope load.](/images/ota/feedback-configuration.png)

<br>

## Keeping It Stable

Feedback comes with a catch. Each stage of the amplifier adds a pole, a frequency above which it starts to delay the signal. With two stages (and a big capacitive load), the signal coming back through the feedback loop can arrive late enough to reinforce itself instead of correcting itself. The result is ringing, overshoot or even oscillation.

The usual fix is **Miller compensation**: a capacitor Cc (with a series resistor Rc) placed across the second stage. Thanks to the Miller effect, this small capacitor looks much bigger from the first stage. It creates one slow dominant pole and pushes the second pole to higher frequencies, so the loop behaves almost like a simple, well-behaved single-pole system.

![The Miller compensation network, with Rc and Cc connected across the second stage.](/images/ota/miller-compensation.png)

The way to measure how far we are from ringing is the **phase margin**. To keep the overshoot below 1%, I needed at least about 71°. Here is where the trade-off appears: a larger Cc gives more phase margin but a slower amplifier, while a smaller Cc is faster but less stable. After a few iterations in simulation, I settled on **Cc = 1.35 pF** and **Rc = 6 kΩ**. The resistor controls an extra zero that would otherwise eat into the phase margin.

<br>

## Spending the Current Wisely

Power is mostly a question of where to put the current. The first stage only needs enough current to get the right transconductance, so each input transistor runs at about 19 µA. The second stage is a different story: it has to drive 20 pF quickly, so it gets the lion's share at about 311 µA.

From these currents I worked out the transistor sizes with the square-law model as a starting point, and then refined everything in Cadence Spectre. In the end, the whole amplifier, bias circuit included, draws **391.6 µA** from each supply, for a total power of **979 µW**.

<br>

## Results

**Frequency response.** The closed-loop gain is **6.02 dB**, which is exactly a gain of 2, and the bandwidth is **9.98 MHz**, right at the 10 MHz target.

![Closed-loop Bode plot: a flat gain of 2 (6.02 dB) up to 9.98 MHz.](/images/ota/closed-loop-bode.png)

Looking at the loop gain tells us about stability. It starts at **53.6 dB** at DC and crosses 0 dB at 8.67 MHz, with a phase margin of **82.9°**. That is well above the 71° needed. I chose to keep this extra margin as a safety buffer for the overshoot, at the cost of a slightly slower response, since there was no hard requirement on speed.

![Loop gain and phase: 53.6 dB at DC, unity gain at 8.67 MHz with an 82.9° phase margin.](/images/ota/loop-gain.png)

**DC accuracy.** For ±1 mV inputs, the output reproduces the expected value with an accuracy of **99.9985%**, comfortably within the 0.1% requirement. The input-referred offset is only 0.24 mV.

**Step response.** For a 1 mV input step, the output settles to within 1% in **65 ns**, with an overshoot of only **0.78%**.

![Response to a 1 mV input step: the output settles in 65 ns with 0.78% overshoot.](/images/ota/step-1mv.png)

With a larger 50 mV step, the output doubles to 100 mV and settles in about 71 ns without any overshoot.

![Response to a 50 mV input step: a clean rise to 100 mV.](/images/ota/step-50mv.png)

Things get more interesting with very large steps, all the way to the edge of the output range. Here the amplifier simply cannot supply enough current to charge the 20 pF load as fast as it wants to. This is called **slew-rate limiting**, and you can see it as a straight ramp instead of a smooth curve. The output takes 175 ns to settle and overshoots by about 6%. This was expected: small signals are what matter most for this application, and supporting faster large steps would have meant a lot more current.

![Response to the largest negative step: a slew-limited ramp down to -1.1 V with some overshoot.](/images/ota/step-minimum.png)

Overall, the output can swing from **-1.10 V to 0.96 V**, which uses most of the ±1.25 V supply.

<br>

## How Robust Is It?

A real chip does not always run at exactly 27°C with perfect supplies, so I tested the amplifier under different conditions, without changing anything in the design:

- **Supply voltage (±10%):** almost no effect. The phase margin stays around 83°, the bandwidth stays between 9.8 and 10.1 MHz, and the overshoot stays below 1%.
- **Load (10× probe, 10 MΩ ‖ 20 pF):** practically no change at all.
- **Temperature (0°C to 80°C):** the biggest effect. When it gets hot, carrier mobility drops and the transistors become weaker. At 80°C the bandwidth falls to 8.73 MHz, the phase margin drops to 80°, and the overshoot rises to about 1.9%. The amplifier still works and stays stable, just slightly outside the nominal specification.

![Closed-loop response at 80°C: the bandwidth drops to 8.73 MHz while the gain stays at 2.](/images/ota/bode-80c.png)

<br>

## Conclusion & Final Notes

The final amplifier hits the main targets: a gain of **1.999 V/V**, a **9.98 MHz** bandwidth, an **82.9°** phase margin with less than 1% overshoot on small steps, and excellent DC accuracy, all for under **1 mW**. Not everything is perfect: a few transistors sit slightly below the 200 mV overdrive voltage target, and large steps are slew-limited. Since the main specifications were met, I chose not to spend more power fixing them.

What I enjoyed most about this project is that no single parameter can be optimized on its own. More current means more speed but more power. Bigger transistors mean more gain but more parasitic capacitance. More compensation means more stability but less bandwidth. Designing the amplifier was really about understanding these trade-offs and choosing where to land.

📄 [Read the full project report (PDF)](/papers/Analog%20Project%20Final%20Report.pdf)
