class ClawRelay < Formula
  desc "Auto-approve Claude Code operations, save API credits"
  homepage "https://github.com/ethclawjack/claw-claude-code-relay"
  url "https://github.com/ethclawjack/claw-claude-code-relay/archive/refs/tags/v1.0.0.tar.gz"
  sha256 "CHECKSUM_TO_BE_UPDATED"
  license "MIT"
  
  depends_on "node"
  
  def install
    system "npm", "install", "--prefer-offline", "--no-audit"
    system "npm", "run", "build"
    bin.install "bin/claw-relay"
  end
  
  test do
    system bin/"claw-relay", "--version"
  end
end
