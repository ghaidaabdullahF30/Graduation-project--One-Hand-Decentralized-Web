const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const User = await hre.ethers.getContractFactory("User");
  const user = await User.deploy();
  await user.waitForDeployment();
  const userAddress = await user.getAddress();
  console.log("User contract deployed to:", userAddress);

  const Service = await hre.ethers.getContractFactory("Service");
  const service = await Service.deploy(userAddress);
  await service.waitForDeployment();
  const serviceAddress = await service.getAddress();
  console.log("Service contract deployed to:", serviceAddress);

  const ServiceRequest = await hre.ethers.getContractFactory("ServiceRequest");
  const serviceRequest = await ServiceRequest.deploy(serviceAddress, userAddress);
  await serviceRequest.waitForDeployment();
  const serviceRequestAddress = await serviceRequest.getAddress();
  console.log("ServiceRequest contract deployed to:", serviceRequestAddress);

  const Rating = await hre.ethers.getContractFactory("Rating");
  const rating = await Rating.deploy(serviceRequestAddress);
  await rating.waitForDeployment();
  const ratingAddress = await rating.getAddress();
  console.log("Rating contract deployed to:", ratingAddress);

  console.log("\nOne Hand — deployment done.");
  console.log("Set in frontend .env: VITE_USER_CONTRACT_ADDRESS=" + userAddress);
  console.log("Set in frontend .env: VITE_SERVICE_CONTRACT_ADDRESS=" + serviceAddress);
  console.log("Set in frontend .env: VITE_SERVICE_REQUEST_CONTRACT_ADDRESS=" + serviceRequestAddress);
  console.log("Set in frontend .env: VITE_RATING_CONTRACT_ADDRESS=" + ratingAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
