{
  inputs.blood-nix.url = "github:grisetio/blood-nix";

  outputs = {blood-nix, ...}: {
    devShells = blood-nix.devShells // {
      aarch64-darwin = blood-nix.devShells.aarch64-darwin // {
        # Blood rejects the Nix SDK's external header symlinks when building ui's AppKit host.
        default = blood-nix.devShells.aarch64-darwin.default.overrideAttrs (old: {
          shellHook = (old.shellHook or "") + ''
            export SDKROOT="''${SDKROOT:-$(/usr/bin/xcrun --sdk macosx --show-sdk-path)}"
          '';
        });
      };
    };
  };
}
