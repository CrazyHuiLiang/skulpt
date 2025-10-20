var $builtinmodule = function (name) {
    "use strict";

    function getConfiguredTarget() {
        var selector, target;

        // 默认使用 id 为 'gameCanvas' 或 'pygame' 的元素
        selector = (Sk.pygame && Sk.pygame.target) || "pygame";
        target = typeof selector === "string" ?
            document.getElementById(selector) :
            selector;

        // 如果目标不存在，创建一个默认的 canvas
        if (!target) {
            target = document.createElement("div");
            target.id = "pygame";
            // 添加一些默认样式
            target.style.width = "800px";
            target.style.height = "600px";
            target.style.border = "1px solid black";
            // 将 canvas 添加到 body 中
            document.body.appendChild(target);
        }

        // 确保容器是空的
        while (target.firstChild) {
            target.removeChild(target.firstChild);
        }

        return target;
    }

    var mod = {};
    
    // 初始化 pygame
    mod.init = new Sk.builtin.func(function() {
        // 初始化 pygame 系统
        // 创建 canvas 元素
        var target = getConfiguredTarget();
        var canvas = document.createElement("canvas");
        canvas.width = 800;
        canvas.height = 600;
        canvas.style.display = "block";
        target.appendChild(canvas);
        
        // 保存 canvas 引用
        mod._canvas = canvas;
        mod._context = canvas.getContext("2d");
        
        // 初始化事件处理器
        initEventHandlers();
        
        // 返回初始化成功的模块数量
        return new Sk.builtin.tuple([5, 0]); // 假设有5个模块成功，0个失败
    });
    
    // 初始化事件处理器
    function initEventHandlers() {
        if (!mod._canvas) return;
        
        var eventQueue = mod._eventQueue || [];
        var keyStates = {};
        var mouseStates = { x: 0, y: 0, buttons: [false, false, false] };
        
        // 保存状态到模块
        mod._keyStates = keyStates;
        mod._mouseStates = mouseStates;
        
        // 键盘事件处理
        document.addEventListener('keydown', function(e) {
            // 阻止默认行为，以便在游戏中可以使用方向键等
            e.preventDefault();
            
            var event = {
                type: mod.KEYDOWN,
                key: e.keyCode,
                unicode: e.key || String.fromCharCode(e.keyCode)
            };
            eventQueue.push(event);
            
            // 更新按键状态
            keyStates[e.keyCode] = true;
        });
        
        document.addEventListener('keyup', function(e) {
            e.preventDefault();
            
            var event = {
                type: mod.KEYUP,
                key: e.keyCode,
                unicode: e.key || String.fromCharCode(e.keyCode)
            };
            eventQueue.push(event);
            
            // 更新按键状态
            keyStates[e.keyCode] = false;
        });
        
        // 鼠标事件处理
        mod._canvas.addEventListener('mousedown', function(e) {
            e.preventDefault();
            
            var rect = mod._canvas.getBoundingClientRect();
            var event = {
                type: mod.MOUSEBUTTONDOWN,
                button: e.button,
                pos: [e.clientX - rect.left, e.clientY - rect.top]
            };
            eventQueue.push(event);
            
            // 更新鼠标状态
            mouseStates.buttons[e.button] = true;
            mouseStates.x = e.clientX - rect.left;
            mouseStates.y = e.clientY - rect.top;
        });
        
        mod._canvas.addEventListener('mouseup', function(e) {
            e.preventDefault();
            
            var rect = mod._canvas.getBoundingClientRect();
            var event = {
                type: mod.MOUSEBUTTONUP,
                button: e.button,
                pos: [e.clientX - rect.left, e.clientY - rect.top]
            };
            eventQueue.push(event);
            
            // 更新鼠标状态
            mouseStates.buttons[e.button] = false;
            mouseStates.x = e.clientX - rect.left;
            mouseStates.y = e.clientY - rect.top;
        });
        
        mod._canvas.addEventListener('mousemove', function(e) {
            var rect = mod._canvas.getBoundingClientRect();
            var event = {
                type: mod.MOUSEMOTION,
                pos: [e.clientX - rect.left, e.clientY - rect.top],
                rel: [e.movementX || 0, e.movementY || 0]
            };
            eventQueue.push(event);
            
            // 更新鼠标位置
            mouseStates.x = e.clientX - rect.left;
            mouseStates.y = e.clientY - rect.top;
        });
        
        // 焦点处理
        mod._canvas.addEventListener('focus', function() {
            mod._hasFocus = true;
        });
        
        mod._canvas.addEventListener('blur', function() {
            mod._hasFocus = false;
            // 当失去焦点时，清除所有按键状态
            for (var key in keyStates) {
                keyStates[key] = false;
            }
        });
    }
    
    // pygame 常量
    mod.QUIT = 1;
    mod.ACTIVEEVENT = 2;
    mod.KEYDOWN = 3;
    mod.KEYUP = 4;
    mod.MOUSEMOTION = 5;
    mod.MOUSEBUTTONDOWN = 6;
    mod.MOUSEBUTTONUP = 7;
    mod.JOYAXISMOTION = 8;
    mod.JOYBALLMOTION = 9;
    mod.JOYHATMOTION = 10;
    mod.JOYBUTTONDOWN = 11;
    mod.JOYBUTTONUP = 12;
    mod.VIDEORESIZE = 13;
    mod.VIDEOEXPOSE = 14;
    mod.NOEVENT = 0;
    
    // 颜色常量
    mod.WHITE = [255, 255, 255];
    mod.BLACK = [0, 0, 0];
    mod.RED = [255, 0, 0];
    mod.GREEN = [0, 255, 0];
    mod.BLUE = [0, 0, 255];
    
    // 显示模块
    mod.display = {};
    mod.display.set_mode = new Sk.builtin.func(function(size, flags, depth) {
        // 设置显示模式，创建主 surface
        if (!mod._canvas) {
            // 如果没有初始化，则初始化
            Sk.misceval.callsimArray(mod.init);
        }
        
        var width = Sk.ffi.remapToJs(size.v[0]);
        var height = Sk.ffi.remapToJs(size.v[1]);
        
        mod._canvas.width = width;
        mod._canvas.height = height;
        
        // 返回一个 Surface 对象，代表主显示 surface
        var mainSurface = new mod.Surface();
        mainSurface.width = width;
        mainSurface.height = height;
        mainSurface.canvas = mod._canvas;
        mainSurface.context = mod._context;
        
        return mainSurface;
    });
    
    mod.display.flip = new Sk.builtin.func(function() {
        // 更新整个显示 surface 到屏幕
        // 由于我们使用 canvas，所有绘制都直接在 canvas 上，所以这个函数可以是空的
        // 或者可以用于同步某些操作
    });
    
    mod.display.update = new Sk.builtin.func(function(rectangle) {
        // 更新显示 surface 的部分区域
        // 如果没有参数，则更新整个 surface
        if (rectangle === undefined) {
            mod.display.flip();
        }
    });
    
    // 创建事件类
    mod.Event = Sk.misceval.buildClass(mod, function($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function(self, eventType, attrs) {
            self.type = eventType;
            if (attrs && attrs.sk$attr) {
                // 如果提供了属性字典，则设置这些属性
                var attrKeys = Sk.abstr.objectGetLIter(attrs).$ob;
                for (var i = 0; i < attrKeys.length; i++) {
                    var key = attrKeys[i];
                    self[key.$jsstr()] = Sk.abstr.objectGetItem(attrs, key);
                }
            }
        });
    }, 'Event', []);

    // 事件模块
    mod.event = {};
    
    // 事件队列操作
    var eventQueue = [];
    mod._eventQueue = eventQueue;
    
    mod.event.get = new Sk.builtin.func(function() {
        // 获取所有当前事件
        var pyEvents = [];
        
        // 转换事件队列为 Python 对象
        for (var i = 0; i < eventQueue.length; i++) {
            var jsEvent = eventQueue[i];
            var eventDict = new Sk.builtin.dict([]);
            Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('type'), new Sk.builtin.int_(jsEvent.type || 0));
            
            if (jsEvent.pos) {
                var posTuple = new Sk.builtin.tuple([
                    new Sk.builtin.int_(jsEvent.pos[0]),
                    new Sk.builtin.int_(jsEvent.pos[1])
                ]);
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('pos'), posTuple);
            }
            
            if (jsEvent.key !== undefined) {
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('key'), new Sk.builtin.int_(jsEvent.key));
            }
            
            if (jsEvent.button !== undefined) {
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('button'), new Sk.builtin.int_(jsEvent.button));
            }
            
            if (jsEvent.rel) {
                var relTuple = new Sk.builtin.tuple([
                    new Sk.builtin.int_(jsEvent.rel[0]),
                    new Sk.builtin.int_(jsEvent.rel[1])
                ]);
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('rel'), relTuple);
            }
            
            var eventObj = Sk.misceval.callsimArray(mod.Event, [new Sk.builtin.int_(jsEvent.type || 0), eventDict]);
            pyEvents.push(eventObj);
        }
        
        // 清空事件队列
        eventQueue.length = 0;
        
        return new Sk.builtin.list(pyEvents);
    });
    
    mod.event.poll = new Sk.builtin.func(function() {
        // 获取单个事件
        if (eventQueue.length > 0) {
            var jsEvent = eventQueue.shift();
            var eventDict = new Sk.builtin.dict([]);
            Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('type'), new Sk.builtin.int_(jsEvent.type || 0));
            
            if (jsEvent.pos) {
                var posTuple = new Sk.builtin.tuple([
                    new Sk.builtin.int_(jsEvent.pos[0]),
                    new Sk.builtin.int_(jsEvent.pos[1])
                ]);
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('pos'), posTuple);
            }
            
            if (jsEvent.key !== undefined) {
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('key'), new Sk.builtin.int_(jsEvent.key));
            }
            
            if (jsEvent.button !== undefined) {
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('button'), new Sk.builtin.int_(jsEvent.button));
            }
            
            if (jsEvent.rel) {
                var relTuple = new Sk.builtin.tuple([
                    new Sk.builtin.int_(jsEvent.rel[0]),
                    new Sk.builtin.int_(jsEvent.rel[1])
                ]);
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('rel'), relTuple);
            }
            
            return Sk.misceval.callsimArray(mod.Event, [new Sk.builtin.int_(jsEvent.type || 0), eventDict]);
        }
        
        // 如果没有事件，返回 type 为 NOEVENT 的事件
        var noneEventDict = new Sk.builtin.dict([]);
        Sk.abstr.objectSetItem(noneEventDict, new Sk.builtin.str('type'), new Sk.builtin.int_(mod.NOEVENT));
        return Sk.misceval.callsimArray(mod.Event, [new Sk.builtin.int_(mod.NOEVENT), noneEventDict]);
    });
    
    mod.event.wait = new Sk.builtin.func(function() {
        // 等待下一个事件
        // 返回下一个事件，如果当前没有事件，则等待直到有事件到达
        if (eventQueue.length > 0) {
            var jsEvent = eventQueue.shift();
            var eventDict = new Sk.builtin.dict([]);
            Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('type'), new Sk.builtin.int_(jsEvent.type || 0));
            
            if (jsEvent.pos) {
                var posTuple = new Sk.builtin.tuple([
                    new Sk.builtin.int_(jsEvent.pos[0]),
                    new Sk.builtin.int_(jsEvent.pos[1])
                ]);
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('pos'), posTuple);
            }
            
            if (jsEvent.key !== undefined) {
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('key'), new Sk.builtin.int_(jsEvent.key));
            }
            
            if (jsEvent.button !== undefined) {
                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('button'), new Sk.builtin.int_(jsEvent.button));
            }
            
            return Sk.misceval.callsimArray(mod.Event, [new Sk.builtin.int_(jsEvent.type || 0), eventDict]);
        }
        
        // 在浏览器环境中实现等待，返回一个 Suspension
        return Sk.misceval.chain(
            Sk.misceval.promiseToSuspension(
                new Promise(function(resolve) {
                    // 简单实现：轮询事件队列
                    var checkEvents = function() {
                        if (eventQueue.length > 0) {
                            var jsEvent = eventQueue.shift();
                            var eventDict = new Sk.builtin.dict([]);
                            Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('type'), new Sk.builtin.int_(jsEvent.type || 0));
                            
                            if (jsEvent.pos) {
                                var posTuple = new Sk.builtin.tuple([
                                    new Sk.builtin.int_(jsEvent.pos[0]),
                                    new Sk.builtin.int_(jsEvent.pos[1])
                                ]);
                                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('pos'), posTuple);
                            }
                            
                            if (jsEvent.key !== undefined) {
                                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('key'), new Sk.builtin.int_(jsEvent.key));
                            }
                            
                            if (jsEvent.button !== undefined) {
                                Sk.abstr.objectSetItem(eventDict, new Sk.builtin.str('button'), new Sk.builtin.int_(jsEvent.button));
                            }
                            
                            resolve(Sk.misceval.callsimArray(mod.Event, [new Sk.builtin.int_(jsEvent.type || 0), eventDict]));
                        } else {
                            setTimeout(checkEvents, 10); // 每10ms检查一次
                        }
                    };
                    checkEvents();
                })
            )
        );
    });
    
    mod.event.peek = new Sk.builtin.func(function(event_type) {
        // 检查是否存在特定类型的事件
        var typeToCheck = Sk.ffi.remapToJs(event_type);
        var hasEvent = false;
        
        for (var i = 0; i < eventQueue.length; i++) {
            if (eventQueue[i].type === typeToCheck) {
                hasEvent = true;
                break;
            }
        }
        
        return hasEvent ? Sk.builtin.bool.true$ : Sk.builtin.bool.false$;
    });
    
    // 时钟模块
    mod.time = {};
    mod.time.Clock = Sk.misceval.buildClass(mod, function($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function(self) {
            self.lastTime = Date.now();
        });
        
        $loc.tick = new Sk.builtin.func(function(self, framerate) {
            var now = Date.now();
            var deltaTime = now - self.lastTime;
            self.lastTime = now;
            
            // 如果指定了帧率，则限制帧率
            if (framerate !== undefined) {
                var targetTime = 1000 / Sk.ffi.remapToJs(framerate);
                if (deltaTime < targetTime) {
                    // 等待直到达到目标时间（在真实环境中需要更复杂的实现）
                }
            }
            
            return new Sk.builtin.int_(Math.floor(deltaTime));
        });
        
        $loc.get_time = new Sk.builtin.func(function(self) {
            var now = Date.now();
            var deltaTime = now - self.lastTime;
            return new Sk.builtin.int_(Math.floor(deltaTime));
        });
    }, 'Clock', []);
    
    mod.time.delay = new Sk.builtin.func(function(milliseconds) {
        // 延迟指定的毫秒数
        var ms = Sk.ffi.remapToJs(milliseconds);
        // 通过返回一个 Suspension 对象实现延迟
        return Sk.misceval.chain(
            Sk.misceval.promiseToSuspension(
                new Promise(function(resolve) {
                    setTimeout(function() {
                        resolve(Sk.builtin.none.none$);
                    }, ms);
                })
            )
        );
    });
    
    mod.time.get_ticks = new Sk.builtin.func(function() {
        // 返回自 pygame 初始化以来的毫秒数
        return new Sk.builtin.int_(Date.now());
    });
    
    // 颜色类
    mod.Color = Sk.misceval.buildClass(mod, function($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function(self, r, g, b, a) {
            self.r = r;
            self.g = g;
            self.b = b;
            self.a = a || new Sk.builtin.int_(255);
        });
        
        $loc.get_rgba = new Sk.builtin.func(function(self) {
            return new Sk.builtin.tuple([self.r, self.g, self.b, self.a]);
        });
    }, 'Color', []);
    
    // Rect 类
    mod.Rect = Sk.misceval.buildClass(mod, function($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function(self, x, y, width, height) {
            self.x = Sk.ffi.remapToJs(x);
            self.y = Sk.ffi.remapToJs(y);
            self.width = Sk.ffi.remapToJs(width);
            self.height = Sk.ffi.remapToJs(height);
        });
        
        $loc.collidepoint = new Sk.builtin.func(function(self, point) {
            var px = Sk.ffi.remapToJs(point.v[0]);
            var py = Sk.ffi.remapToJs(point.v[1]);
            
            var isColliding = px >= self.x && 
                             px <= self.x + self.width &&
                             py >= self.y && 
                             py <= self.y + self.height;
            
            return isColliding ? Sk.builtin.bool.true$ : Sk.builtin.bool.false$;
        });
        
        $loc.colliderect = new Sk.builtin.func(function(self, rect) {
            var isColliding = !(rect.x > self.x + self.width ||
                               rect.x + rect.width < self.x ||
                               rect.y > self.y + self.height ||
                               rect.y + rect.height < self.y);
            
            return isColliding ? Sk.builtin.bool.true$ : Sk.builtin.bool.false$;
        });
    }, 'Rect', []);
    
    // Surface 类 (简化版本)
    mod.Surface = Sk.misceval.buildClass(mod, function($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function(self, size) {
            if (size === undefined) {
                // 如果没有提供尺寸，创建一个默认大小的 surface
                self.width = 100;
                self.height = 100;
                var canvas = document.createElement("canvas");
                canvas.width = self.width;
                canvas.height = self.height;
                var context = canvas.getContext("2d");
                self.canvas = canvas;
                self.context = context;
            } else {
                var width = Sk.ffi.remapToJs(size.v[0]);
                var height = Sk.ffi.remapToJs(size.v[1]);
                
                // 创建一个 canvas 作为后端存储
                var canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                var context = canvas.getContext("2d");
                
                self.canvas = canvas;
                self.context = context;
                self.width = width;
                self.height = height;
            }
        });
        
        $loc.fill = new Sk.builtin.func(function(self, color) {
            var r, g, b, a = 255;
            if (Sk.builtin.checkSequence(color)) {
                // 颜色是元组/列表 [r, g, b] 或 [r, g, b, a]
                var colorArray = Sk.ffi.remapToJs(color);
                r = colorArray[0];
                g = colorArray[1];
                b = colorArray[2];
                if (colorArray.length > 3) {
                    a = colorArray[3];
                }
            } else if (color.tp$name === 'Color') {
                // 颜色是 pygame.Color 对象
                r = Sk.ffi.remapToJs(color.r);
                g = Sk.ffi.remapToJs(color.g);
                b = Sk.ffi.remapToJs(color.b);
                a = Sk.ffi.remapToJs(color.a);
            } else {
                // 假设是一个单一颜色值（可能是 int）
                var colorVal = Sk.ffi.remapToJs(color);
                r = (colorVal >> 16) & 0xFF;
                g = (colorVal >> 8) & 0xFF;
                b = colorVal & 0xFF;
            }
            
            self.context.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
            self.context.fillRect(0, 0, self.width, self.height);
        });
        
        $loc.blit = new Sk.builtin.func(function(self, source, dest) {
            // 将一个 surface 绘制到另一个 surface 上
            var destX = 0, destY = 0;
            
            if (Sk.builtin.checkSequence(dest)) {
                // 如果 dest 是坐标 [x, y]
                destX = Sk.ffi.remapToJs(dest.v[0]);
                destY = Sk.ffi.remapToJs(dest.v[1]);
            } else if (dest.tp$name === 'Rect') {
                // 如果 dest 是 Rect 对象
                destX = dest.x;
                destY = dest.y;
            } else {
                // 假设是单个数字，这在 pygame 中不常见，但为了完整性处理
                destX = Sk.ffi.remapToJs(dest);
                destY = 0;
            }
            
            self.context.drawImage(source.canvas, destX, destY);
        });
        
        // 绘制矩形
        $loc.draw_rect = new Sk.builtin.func(function(self, color, rect, width) {
            var r, g, b, a = 255;
            if (Sk.builtin.checkSequence(color)) {
                var colorArray = Sk.ffi.remapToJs(color);
                r = colorArray[0];
                g = colorArray[1];
                b = colorArray[2];
                if (colorArray.length > 3) {
                    a = colorArray[3];
                }
            } else {
                r = Sk.ffi.remapToJs(color.r);
                g = Sk.ffi.remapToJs(color.g);
                b = Sk.ffi.remapToJs(color.b);
                a = Sk.ffi.remapToJs(color.a);
            }
            
            var x, y, w, h;
            if (rect.tp$name === 'Rect') {
                x = rect.x;
                y = rect.y;
                w = rect.width;
                h = rect.height;
            } else if (Sk.builtin.checkSequence(rect)) {
                var rectArray = Sk.ffi.remapToJs(rect);
                x = rectArray[0];
                y = rectArray[1];
                w = rectArray[2];
                h = rectArray[3];
            }
            
            var lineWidth = width ? Sk.ffi.remapToJs(width) : 1;
            
            self.context.strokeStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
            self.context.lineWidth = lineWidth;
            self.context.strokeRect(x, y, w, h);
        });
        
        // 绘制填充矩形
        $loc.fill_rect = new Sk.builtin.func(function(self, color, rect) {
            var r, g, b, a = 255;
            if (Sk.builtin.checkSequence(color)) {
                var colorArray = Sk.ffi.remapToJs(color);
                r = colorArray[0];
                g = colorArray[1];
                b = colorArray[2];
                if (colorArray.length > 3) {
                    a = colorArray[3];
                }
            } else {
                r = Sk.ffi.remapToJs(color.r);
                g = Sk.ffi.remapToJs(color.g);
                b = Sk.ffi.remapToJs(color.b);
                a = Sk.ffi.remapToJs(color.a);
            }
            
            var x, y, w, h;
            if (rect.tp$name === 'Rect') {
                x = rect.x;
                y = rect.y;
                w = rect.width;
                h = rect.height;
            } else if (Sk.builtin.checkSequence(rect)) {
                var rectArray = Sk.ffi.remapToJs(rect);
                x = rectArray[0];
                y = rectArray[1];
                w = rectArray[2];
                h = rectArray[3];
            }
            
            self.context.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
            self.context.fillRect(x, y, w, h);
        });
        
        // 绘制圆形
        $loc.draw_circle = new Sk.builtin.func(function(self, color, center, radius, width) {
            var r, g, b, a = 255;
            if (Sk.builtin.checkSequence(color)) {
                var colorArray = Sk.ffi.remapToJs(color);
                r = colorArray[0];
                g = colorArray[1];
                b = colorArray[2];
                if (colorArray.length > 3) {
                    a = colorArray[3];
                }
            } else {
                r = Sk.ffi.remapToJs(color.r);
                g = Sk.ffi.remapToJs(color.g);
                b = Sk.ffi.remapToJs(color.b);
                a = Sk.ffi.remapToJs(color.a);
            }
            
            var centerX = Sk.ffi.remapToJs(center.v[0]);
            var centerY = Sk.ffi.remapToJs(center.v[1]);
            var rad = Sk.ffi.remapToJs(radius);
            var lineWidth = width ? Sk.ffi.remapToJs(width) : 1;
            
            self.context.beginPath();
            self.context.arc(centerX, centerY, rad, 0, 2 * Math.PI);
            if (lineWidth === 0) { // 填充圆形
                self.context.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
                self.context.fill();
            } else { // 绘制圆形边框
                self.context.strokeStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
                self.context.lineWidth = lineWidth;
                self.context.stroke();
            }
        });
        
        $loc.get_width = new Sk.builtin.func(function(self) {
            return new Sk.builtin.int_(self.width);
        });
        
        $loc.get_height = new Sk.builtin.func(function(self) {
            return new Sk.builtin.int_(self.height);
        });
        
        $loc.lock = new Sk.builtin.func(function(self) {
            // 在浏览器环境中，Canvas 操作是同步的，所以锁定是不必要的
            return Sk.builtin.none.none$;
        });
        
        $loc.unlock = new Sk.builtin.func(function(self) {
            // 在浏览器环境中，Canvas 操作是同步的，所以解锁是不必要的
            return Sk.builtin.none.none$;
        });
        
        $loc.set_at = new Sk.builtin.func(function(self, pos, color) {
            // 设置单个像素的颜色
            var x = Sk.ffi.remapToJs(pos.v[0]);
            var y = Sk.ffi.remapToJs(pos.v[1]);
            
            var r, g, b, a = 255;
            if (Sk.builtin.checkSequence(color)) {
                var colorArray = Sk.ffi.remapToJs(color);
                r = colorArray[0];
                g = colorArray[1];
                b = colorArray[2];
                if (colorArray.length > 3) {
                    a = colorArray[3];
                }
            } else {
                r = Sk.ffi.remapToJs(color.r);
                g = Sk.ffi.remapToJs(color.g);
                b = Sk.ffi.remapToJs(color.b);
                a = Sk.ffi.remapToJs(color.a);
            }
            
            var imageData = self.context.createImageData(1, 1);
            var data = imageData.data;
            data[0] = r; // R
            data[1] = g; // G
            data[2] = b; // B
            data[3] = a; // A
            
            self.context.putImageData(imageData, x, y);
        });
        
        $loc.get_at = new Sk.builtin.func(function(self, pos) {
            // 获取单个像素的颜色
            var x = Sk.ffi.remapToJs(pos.v[0]);
            var y = Sk.ffi.remapToJs(pos.v[1]);
            
            var imageData = self.context.getImageData(x, y, 1, 1);
            var data = imageData.data;
            
            // 返回 (r, g, b, a) 元组
            return new Sk.builtin.tuple([
                new Sk.builtin.int_(data[0]),
                new Sk.builtin.int_(data[1]),
                new Sk.builtin.int_(data[2]),
                new Sk.builtin.int_(data[3])
            ]);
        });
    }, 'Surface', []);
    
    // 绘制模块
    mod.draw = {};
    mod.draw.rect = new Sk.builtin.func(function(surface, color, rect, width) {
        // 在给定 surface 上绘制矩形
        surface.context.save();
        var r, g, b, a = 255;
        if (Sk.builtin.checkSequence(color)) {
            var colorArray = Sk.ffi.remapToJs(color);
            r = colorArray[0];
            g = colorArray[1];
            b = colorArray[2];
            if (colorArray.length > 3) {
                a = colorArray[3];
            }
        } else {
            r = Sk.ffi.remapToJs(color.r);
            g = Sk.ffi.remapToJs(color.g);
            b = Sk.ffi.remapToJs(color.b);
            a = Sk.ffi.remapToJs(color.a);
        }
        
        var x, y, w, h;
        if (rect.tp$name === 'Rect') {
            x = rect.x;
            y = rect.y;
            w = rect.width;
            h = rect.height;
        } else if (Sk.builtin.checkSequence(rect)) {
            var rectArray = Sk.ffi.remapToJs(rect);
            x = rectArray[0];
            y = rectArray[1];
            w = rectArray[2];
            h = rectArray[3];
        }
        
        var lineWidth = width ? Sk.ffi.remapToJs(width) : 1;
        
        surface.context.strokeStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
        surface.context.lineWidth = lineWidth;
        surface.context.strokeRect(x, y, w, h);
        surface.context.restore();
        return Sk.builtin.none.none$;
    });
    
    mod.draw.circle = new Sk.builtin.func(function(surface, color, center, radius, width) {
        // 在给定 surface 上绘制圆形
        surface.context.save();
        var r, g, b, a = 255;
        if (Sk.builtin.checkSequence(color)) {
            var colorArray = Sk.ffi.remapToJs(color);
            r = colorArray[0];
            g = colorArray[1];
            b = colorArray[2];
            if (colorArray.length > 3) {
                a = colorArray[3];
            }
        } else {
            r = Sk.ffi.remapToJs(color.r);
            g = Sk.ffi.remapToJs(color.g);
            b = Sk.ffi.remapToJs(color.b);
            a = Sk.ffi.remapToJs(color.a);
        }
        
        var centerX = Sk.ffi.remapToJs(center.v[0]);
        var centerY = Sk.ffi.remapToJs(center.v[1]);
        var rad = Sk.ffi.remapToJs(radius);
        var lineWidth = width ? Sk.ffi.remapToJs(width) : 1;
        
        surface.context.beginPath();
        surface.context.arc(centerX, centerY, rad, 0, 2 * Math.PI);
        if (lineWidth === 0) { // 填充圆形
            surface.context.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
            surface.context.fill();
        } else { // 绘制圆形边框
            surface.context.strokeStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
            surface.context.lineWidth = lineWidth;
            surface.context.stroke();
        }
        surface.context.restore();
        return Sk.builtin.none.none$;
    });
    
    mod.draw.line = new Sk.builtin.func(function(surface, color, start_pos, end_pos, width) {
        var r, g, b, a = 255;
        if (Sk.builtin.checkSequence(color)) {
            var colorArray = Sk.ffi.remapToJs(color);
            r = colorArray[0];
            g = colorArray[1];
            b = colorArray[2];
            if (colorArray.length > 3) {
                a = colorArray[3];
            }
        } else {
            r = Sk.ffi.remapToJs(color.r);
            g = Sk.ffi.remapToJs(color.g);
            b = Sk.ffi.remapToJs(color.b);
            a = Sk.ffi.remapToJs(color.a);
        }
        
        var startX = Sk.ffi.remapToJs(start_pos.v[0]);
        var startY = Sk.ffi.remapToJs(start_pos.v[1]);
        var endX = Sk.ffi.remapToJs(end_pos.v[0]);
        var endY = Sk.ffi.remapToJs(end_pos.v[1]);
        var lineWidth = width ? Sk.ffi.remapToJs(width) : 1;
        
        surface.context.beginPath();
        surface.context.moveTo(startX, startY);
        surface.context.lineTo(endX, endY);
        surface.context.strokeStyle = "rgba(" + r + "," + g + "," + b + "," + (a/255) + ")";
        surface.context.lineWidth = lineWidth;
        surface.context.stroke();
        
        return Sk.builtin.none.none$;
    });
    
    return mod;
};