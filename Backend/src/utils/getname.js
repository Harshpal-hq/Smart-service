function getNameFromEmail(email) {
  let name = email.split("@")[0];

  name = name.replace(/[0-9]/g, "");

  name = name.replace(/[_\.]/g, " ");

  name = name.split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return name;
}

module.exports = getNameFromEmail;