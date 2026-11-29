# Room communication: preset phrases only

The room supports five preset phrases. There is no free-text composer, server mode switch, or free-text send API. The server accepts only the five known phrase IDs, rate-limits them, and does not relay arbitrary text or additional user fields.

- Button: **Communicate** / **交流** (shown while online).
- Phrases: 你好、谢谢、再见、很高兴认识、跟我来 (Hello, Thank you, Goodbye, Nice to meet you, Follow me).
- Use `mountPresetCommunication` for the picker, `sendPhrase(id)` to send, and `onPhrase` with `phraseText(id, language)` to show the recipient’s language. Render using `textContent`.
- Deploy the frontend and room server together. Test with separate browser sessions; check that the room rejects free-text frames and unknown phrase IDs. Older versions that supported free text must be replaced rather than just hiding their input.

Preset phrases do not exempt an operator from otherwise applicable licensing, filing, security, or moderation obligations. 中国大陆部署时仍应核对适用的许可、备案与安全管理要求。参见[工信部《互联网信息服务管理办法》](https://sdca.miit.gov.cn/zwgk/fgbz/art/2026/art_fea940f81f1d423e87101adf147ab979.html)。
