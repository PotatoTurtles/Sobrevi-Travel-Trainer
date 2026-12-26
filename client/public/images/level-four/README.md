# Level four illustrations

These reusable SVGs support broad, context-based prompts. The person base and its hair or hat overlays share a `240 × 320` viewBox, so they can be layered directly:

```jsx
<div className="person-illustration">
  <img src="/images/level-four/person-body.svg" alt="" />
  <img src="/images/level-four/hair-curly.svg" alt="" />
</div>
```

Use the same position and dimensions for each layer. Scene illustrations use a `240 × 180` viewBox and have no embedded answer text, leaving the learner to infer the setting from the image.
