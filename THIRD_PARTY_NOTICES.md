# Third-party notices

The viewer includes these open-source components, unmodified, in `viewer/lib`.

| Component | Version | Files | Licence |
|---|---|---|---|
| three.js | r128 (0.128.0) | three.min.js, OrbitControls.js, STLLoader.js, OBJLoader.js, GLTFLoader.js, PLYLoader.js, 3MFLoader.js | MIT |
| fflate | 0.6.9 (bundled with three.js 0.128.0) | fflate.min.js | MIT |
| occt-import-js | 0.0.23 | occt-import-js.js, occt-import-js.wasm | LGPL-2.1, see `viewer/lib/license.occt-import-js.txt` |
| Open CASCADE Technology (inside occt-import-js) | | occt-import-js.wasm | LGPL-2.1 with Open CASCADE exception, see `viewer/lib/license.occt.txt` |

occt-import-js is used as a separate, unmodified library file loaded by the viewer. Its source code is available at <https://github.com/kovacsv/occt-import-js>, and Open CASCADE Technology's at <https://dev.opencascade.org>.

## three.js and fflate: MIT licence

The MIT License

Copyright © 2010-2021 three.js authors (three.js)
Copyright (c) 2020 Arjun Barrett (fflate)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
