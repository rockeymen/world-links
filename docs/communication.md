# Room communication modes

The site operator chooses **one mode per deployment**, not per visitor. Use the same mode in the frontend and room Worker:

| Mode | Worker variable | Frontend `chatMode` | Behavior |
| --- | --- | --- | --- |
| Preset phrases (default) | `WL_CHAT_MODE = "preset"` | `"preset"` | No free text box. “Communicate” opens five messages. The room accepts only their predefined IDs and rejects text chat frames. |
| Free chat (opt-in) | `WL_CHAT_MODE = "free"` | `"free"` | The host provides a text input and handles moderation and legal obligations. Preset phrase frames are ignored. |

Missing or unrecognized configuration falls back to preset. In preset mode use `mountPresetCommunication`, `sendPhrase(id)` and `onPhrase` with `phraseText(id, language)`. Place the button in the chat slot and show it only while online. The preset IDs display as 你好、谢谢、再见、很高兴认识、跟我来 (Hello, Thank you, Goodbye, Nice to meet you, Follow me). In free mode only, use `sendChat(text)` and `onChat`. Render any text with `textContent`. Roll out room and client together, then verify using two browsers and that the server discards messages from the other mode.

## Mainland China deployment notice

If operating free chat in mainland China, check the applicable qualification, license or filing requirements with the relevant regulator **before enabling it**. Complete the corresponding licensing or filing when required, and meet applicable content and security obligations. The exact requirements depend on how the service is offered. Choosing preset phrases is not an exemption from any other legal obligations.

中国大陆部署提示：自由聊天上线前请向主管部门确认适用要求，并依法办理相应许可证或备案（如适用），履行内容与安全管理义务。具体要求取决于服务形态。预置短语不等于免除其他合规义务。参见[工信部《互联网信息服务管理办法》](https://sdca.miit.gov.cn/zwgk/fgbz/art/2026/art_fea940f81f1d423e87101adf147ab979.html)。
