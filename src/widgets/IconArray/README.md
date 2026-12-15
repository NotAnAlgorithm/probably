# IconArray

Show a crowd as a grid and optionally pull one subset into a group. The initial positions come from the step seed and stay consistent on reload.

- `n` sets the crowd size. Each list in `attributes` contains zero-based person IDs. An ID can appear once in each list, so a person can have both attributes.
- `labels` names the two attributes.
- `groupBy` adds a control that brings the chosen attribute to the top. When grouping by test result, each group starts with the people who have the condition. `highlight` dims people outside the chosen attribute.

A filled circle marks the first attribute, and a ring marks the second. A person can have both marks. The legend and text summary explain the marks, report the overlap, and announce when the group moves. A keyboard-operable button starts the regroup, and reduced motion shows the new positions immediately.

![A crowd of 1,000 after the positive tests are grouped at the top](gallery.png)

The second gallery example starts with `initialGroupBy: "has"` and regroups using `groupBy: "positive"`. Supply `regroupLabel` to name the action. The caption shows the count with both attributes out of the active group. A keyboard user returns to the caption after regrouping and can tab to **Continue**.
