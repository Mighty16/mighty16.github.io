---
tags: 
  - GameDev
  - Godot 
  - C#
  - GDScript
title: Choosing Godot version to use
date: 24.11.2026
prev: 
  id: starting-game-dev-journey
  title: Starting My Game Dev Journey
---

Usually, we pick the latest version of software and use all the new features that were generously shipped by the developers; dropping or updating older versions is expected user behavior. At first sight, things are a little different for Godot, but after a closer look, they become even more distinct. After further comparison, we see that our project requirements define which version we should pick—and vice versa: the version we pick defines our project's features, and that is what we need to think ahead about.

## What versions are available? C# vs GDScript

First, let's go to the official Godot download page and see what options we have: 

![Godot Page Screenshot](godot_versions.png)
*<small>Godot versions as of the time of writing (November 2026)</small>*

Godot Engine 4.7.2  - this version uses its own language called GDScript  
Godot Engine 4.7.2 - .NET (C# support) - as it states in its name C# language support

So, at this point I can pick which language I would like to use for my project. 

**C#** is a statically typed, object-oriented language created by Microsoft in 2000, running on the .NET runtime. It compiles to fast native-like code, supports classes, interfaces, generics, LINQ, and async/await, and has a huge ecosystem of libraries plus excellent IDE tooling (Visual Studio, Rider).

**GDScript** is Godot’s built-in, Python-like scripting language. It is tightly integrated with the engine, has almost no setup, and reloads instantly.

When I try to find the benefits of GDScript all I see that it is "integrated with the engine" and can use "hot reload" in editor.
Looking through [the official docs](https://docs.godotengine.org/en/4.7/) of Godot I can say that there is no difference between languages from engine's point of view. Everything that can be done with GDScript can also be implemented with C#.  

But GDScript has a number of flaws that I find quite important:  
- **Runtime errors instead of compile-time errors** - typos and wrong types only surface when that code path executes   
- **Weak refactoring** - renaming a method or finding usages across a big project is manual and error-prone  
- **Small ecosystem** - few third-party libraries, and knowledge doesn't transfer to or from other industries   

C# has significant benefits compared to GDScript:

Strict typing, interfaces, generics, nullable reference types, enums, abstract classes - can result in better code design. C# is faster at calculations and non-engine tasks and has large ecosystem, the experience with C# can be applied somewhere else

The codebase can also benefit from C# built in features:
- **LINQ** - query collections in one line instead of manual loops
- **async/await + Task** - powerful sequencing and non-blocking operations
- **Events and delegates (`Action`, `Func`)** - flexible callbacks beyond Godot signals
- **pattern matching** - for clean state handling.

At first glance, the choice seems easy - simply picking the C# version. Or it's not so simple?
## Cross platform, right?
How do I decide which platforms my game should run on?

Of course, it depends on the game itself - factors like controls, screen size, genre, and hardware requirements. For example, a first-person shooter is more comfortable to play on a PC with a large screen, precise mouse aiming, and sufficient hardware power. For web games, players usually expect fast download speeds, quick startup times, and simple gameplay for short sessions (though there are exceptions, of course).

Another factor is what I, as the developer of my game, can technically achieve. For instance, if I made a Match-3 game for the web and later wanted to launch it on mobile, how much effort would that take? Would I need to change my code? How much time would it take? Would I have more bugs to fix? Or perhaps I have a game that can be launched on all platforms from the start - think of a puzzle with simple click/tap controls, for example.

Godot supports Windows, macOS, Linux, iOS, Android, Web, and even modern consoles.* I can ship my game to different audiences, which sounds great. Therefore, I would want to use this feature to run my games on as many platforms as possible.

But if I choose to use C# for my development, I have another problem here:

The newest (starting from 4.x) Godot versions with C# support cannot export to the Web and do not have full support for export on mobile platforms.

Godot 3 used the **Mono** runtime, which Microsoft had made WebAssembly-compatible, so C# web export worked. Godot 4 switched to **.NET 6+ (CoreCLR)** - a JIT-compiling runtime that _cannot run in a browser_, since browsers forbid native code generation at runtime. To get .NET into a browser you need a WASM build of the runtime, but Microsoft's official web loader (`dotnet.js`) assumes _it_ initializes the runtime - while in Godot the engine must start the runtime itself. That incompatibility ("the JS issue") breaks APIs implemented via JavaScript interop (crypto, globalization, etc.)

So, in order to export to all my required platforms, I should use the GDScript version of Godot 4.x. This brings me back to the language choice and adds more constraints to my development habits and preferences. But what if I still want to use C# for my code? Do I have any options left?

## Old, but Gold. Godot 3.6

Godot 3.6.x offers both desired features: games can be developed using C# and still be exported for the web as well as mobile platforms. Of course, it is not that simple; this version is old and has many downsides.

**Export limitations and issues**  
First of all, we should consider the resulting binary size. Godot 3.6.3 C# will produce a bundle approximately twice the size for web compared to GDScript. This can result in the unavailability to publish on some web game platforms like [Crazy Games](https://www.crazygames.com/) (which have specific size limits).

Second, Mono runs as an interpreter in-browser (no JIT), noticeably slower than GDScript's WASM build in many workloads.   

**Security**  
Godot 4 introduced full PCK encryption, which can help protect the game slightly. 3.6 C# is too old and doesn't have that, so additional steps are required to protect the game.

**Engine Features**  
Newer Godot versions have many impressive features that Godot 3.6.x does not have.  
Some of them may be very significant, such as:  
- Vulkan-based rendering support   
- New UI themes  
- Redesigned TileMap/TileMapLayer (faster and more flexible)  
- Rewritten AnimationTree, retargeting, and the SkeletonModifier system

## Let's compare versions once again

| Version             | New Features | Security (code)    | Godot's built-in security options                        | Export for Desired platforms |
| ------------------- | :----------: | ------------------ | -------------------------------------------------------- | ---------------------------- |
| 3.6.x GDScript      |      ❌       | ❌ decompilable     | AES-256 script encryption; custom templates required     | ✅                            |
| 3.6.x C# (Mono 6.x) |      ❌       | ⚠️ IL decompilable | Script-only encryption; Mono IL stays readable           | (partially)                  |
| 4.x GDScript        |      ✅       | ❌ decompilable     | Full Encryption tab; Android Gradle encryption since 4.5 | ✅                            |
| 4.x C# (.NET 8/9)   |      ✅       | ✅ NativeAOT        | Same Encryption tab; iOS C# compiled native              | ❌                            |

## Conclusions

* **Godot 4.x C# with all supported platforms** - "ideal" option - not available yet, maybe in the future.
* **Godot 3.6.3** - "stable" option meeting the most important criteria - C# support, export for all platforms. Lacks up-to-date versions features and can have limitations and issues that would take some time to resolve.
* **Godot 4.x C# community fork** ([ComplexRobot](https://github.com/ComplexRobot/godot-dotnet-web-export)) that can export for web and mobile - can have bugs, no guaranties for success, things can change and break in the future
* **Godot 4.x GDScript** - the most "safe" option, You get all the new features, export to all platforms, smaller binary size, a lot less export issues. But must use GDScript instead C# and have to be ready to protect the game against decompilation somehow. 

**My pick is Godot 3.6.3 C# for now** as it has worked in the past; that means I can build a game with it and it will provide the desired experience while I explore Godot. All issues and limitations seem manageable.

My secondary choice is using Godot 4.x with GDScript if I am certain I need up-to-date engine features and the primary goal is to meet the requirements of a particular platform without too much effort.

As a research project, I would choose Godot 4.x C# community forks in order to try to get all the benefits of both C# and Godot 4. Maybe I will find a solution for my specific case or, at least, get to know Godot better.
### Links
[Godot Engine](https://godotengine.org/), [Godot 3.6 Docs](https://docs.godotengine.org/en/3.6/), [Godot 4.7 Docs](https://docs.godotengine.org/en/4.7/), [Is there an update on exporting c# projects to Web](https://forum.godotengine.org/t/is-there-an-update-on-exporting-c-projects-to-web/128821/21), [Crazy Games](https://www.crazygames.com/)